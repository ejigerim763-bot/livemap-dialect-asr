#!/usr/bin/env node
/*
 * 三张活地图 · 服务器（零依赖，Node.js 18+）
 *
 * 提供：
 *   - public/ 下的静态网页
 *   - 共享反馈：GET/POST /api/feedback（公开），管理接口需 ADMIN_TOKEN
 *   - 地图问答：POST /api/ask（服务器端检索 + 调用大模型，密钥只在服务器）
 *
 * 环境变量见 .env.example。启动：node server.js
 */
'use strict';

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

loadDotEnv(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const AI_BASE_URL = (process.env.AI_BASE_URL || 'http://ainet-hub.com/v1').replace(/\/+$/, '');
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'glm-5.2';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'storage'));
const PUBLIC_DIR = path.join(__dirname, 'public');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');

const MAP_DATA = require('./public/data.js');
const core = require('./public/core.js');
const INDEX = core.buildIndex(MAP_DATA);
const NODE_IDS = new Set(MAP_DATA.nodes.map((n) => n.id));

const LIMITS = { content: 1000, nickname: 20, link: 300, body: 16 * 1024, question: 300 };
const TYPES = ['内容错误', '解释不清', '来源问题', '使用问题', '其他建议'];
const STATUSES = ['待处理', '处理中', '已处理'];
const MAPS = ['site', 'domain', 'eco', 'cog'];
const DIMS = new Set(MAP_DATA.review.dims.map((d) => d.id));

if (!ADMIN_TOKEN || ADMIN_TOKEN.length < 16) {
  console.warn('[警告] 未设置 ADMIN_TOKEN 或长度不足 16 位：管理接口已禁用。');
}
if (!AI_API_KEY) console.warn('[提示] 未设置 AI_API_KEY：地图问答只返回相关卡片，不调用大模型。');

/* ---------------- 反馈存储：JSON 文件 + 串行写入 ---------------- */
let store = { seq: 0, items: [] };
let writeChain = Promise.resolve();

function loadStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    const raw = fs.readFileSync(FEEDBACK_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) store = parsed;
  } catch (e) {
    if (e.code !== 'ENOENT') {
      console.error('反馈文件无法读取，已停止启动以免覆盖数据：', e.message);
      process.exit(1);
    }
  }
}

function persist() {
  const snapshot = JSON.stringify(store, null, 2);
  writeChain = writeChain.then(async () => {
    const tmp = FEEDBACK_FILE + '.' + process.pid + '.tmp';
    await fsp.writeFile(tmp, snapshot, 'utf8');
    await fsp.rename(tmp, FEEDBACK_FILE);
  });
  return writeChain;
}

function publicView(item) {
  return {
    id: item.id, target: item.target, type: item.type, dim: item.dim || '', content: item.content,
    link: item.link, nickname: item.nickname, createdAt: item.createdAt,
    status: item.status, reply: item.reply, replyAt: item.replyAt || '', version: item.version
  };
}

/* ---------------- 限流（内存） ---------------- */
const buckets = new Map();
// 只检查不计数
function rateOk(key, max, windowMs) {
  const now = Date.now();
  const fresh = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  buckets.set(key, fresh);
  return fresh.length < max;
}
function rateHit(key) {
  const b = buckets.get(key) || [];
  b.push(Date.now());
  buckets.set(key, b);
}
// 检查并计数
function rateLimit(key, max, windowMs) {
  if (!rateOk(key, max, windowMs)) return false;
  rateHit(key);
  return true;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of buckets) if (!v.some((t) => now - t < 3600e3)) buckets.delete(k);
}, 600e3).unref();

function clientIp(req) {
  if (TRUST_PROXY) {
    const xf = req.headers['x-forwarded-for'];
    if (xf) return String(xf).split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

/* ---------------- 工具函数 ---------------- */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  // 试音页：'wasm-unsafe-eval' 让浏览器能跑识别模型；media-src 的 blob: 用来回放刚录的声音；
  // connect-src 里的三个站只在本站没放模型文件时用来下载模型（下载后核对 SHA-256）。
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; media-src 'self' blob:; connect-src 'self' https://huggingface.co https://*.hf.co https://hf-mirror.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};

function send(res, status, body, headers) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  const payload = isJson ? JSON.stringify(body) : body;
  res.writeHead(status, Object.assign({}, SECURITY_HEADERS, {
    'Content-Type': isJson ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store'
  }, headers || {}));
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > LIMITS.body) { reject(Object.assign(new Error('请求内容过长'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(Object.assign(new Error('请求格式不是有效的 JSON'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function str(v, max) {
  if (typeof v !== 'string') return '';
  // 去掉控制字符（保留换行和制表）
  return v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max);
}

function validUrl(u) {
  if (!u) return '';
  try {
    const x = new URL(u);
    return (x.protocol === 'http:' || x.protocol === 'https:') ? x.toString() : null;
  } catch (e) { return null; }
}

function isAdmin(req) {
  if (!ADMIN_TOKEN || ADMIN_TOKEN.length < 16) return false;
  const h = String(req.headers.authorization || '');
  const m = h.match(/^Bearer (.+)$/);
  if (!m) return false;
  const a = crypto.createHash('sha256').update(m[1]).digest();
  const b = crypto.createHash('sha256').update(ADMIN_TOKEN).digest();
  return crypto.timingSafeEqual(a, b);
}

function csvCell(v) {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // 防止表格软件把内容当公式执行
  return '"' + s.replace(/"/g, '""') + '"';
}

/* ---------------- 反馈接口 ---------------- */
async function createFeedback(req, res) {
  const ip = clientIp(req);
  // 课堂互评时很多同学共用校园网出口 IP，所以单 IP 上限不宜过低；只有成功提交才计数
  if (!rateOk('fb:' + ip, 20, 10 * 60e3)) return send(res, 429, { error: '这个网络下提交太频繁了，请几分钟后再试。' });
  if (!rateOk('fb:all', 300, 60 * 60e3)) return send(res, 429, { error: '全站提交量暂时过大，请稍后再试。' });
  const body = await readJson(req);

  const content = str(body.content, LIMITS.content + 1);
  if (!content) return send(res, 400, { error: '请填写反馈的具体内容。' });
  if (content.length > LIMITS.content) return send(res, 400, { error: '具体内容最多 ' + LIMITS.content + ' 字。' });
  const type = TYPES.includes(body.type) ? body.type : null;
  if (!type) return send(res, 400, { error: '请选择反馈类型。' });
  const link = validUrl(str(body.link, LIMITS.link));
  if (link === null) return send(res, 400, { error: '参考链接必须以 http:// 或 https:// 开头。' });

  const t = body.target || {};
  const map = MAPS.includes(t.map) ? t.map : 'site';
  let node = '';
  if (map !== 'site' && t.node) {
    if (!NODE_IDS.has(t.node)) return send(res, 400, { error: '反馈对象不存在。' });
    const n = MAP_DATA.nodes.find((x) => x.id === t.node);
    if (n.map !== map) return send(res, 400, { error: '反馈对象与地图不匹配。' });
    node = t.node;
  }
  const dim = DIMS.has(body.dim) ? body.dim : '';

  store.seq += 1;
  const item = {
    id: 'F-' + String(store.seq).padStart(4, '0'),
    target: { map, node },
    type, dim, content, link,
    nickname: str(body.nickname, LIMITS.nickname) || '匿名',
    createdAt: new Date().toISOString(),
    status: '待处理', reply: '', replyAt: '', version: '',
    // 仅管理员可见：用于识别刷屏，不公开
    ipHash: crypto.createHash('sha256').update(ip + (ADMIN_TOKEN || 'salt')).digest('hex').slice(0, 12)
  };
  store.items.push(item);
  rateHit('fb:' + ip); rateHit('fb:all');
  try {
    await persist();
  } catch (e) {
    store.items.pop(); store.seq -= 1;
    console.error('保存反馈失败：', e);
    return send(res, 500, { error: '服务器未能保存反馈，请稍后重试。' });
  }
  send(res, 201, { item: publicView(item) });
}

function listFeedback(req, res) {
  const items = store.items.slice().reverse().map(publicView);
  send(res, 200, { items });
}

async function adminUpdate(req, res, id) {
  if (!isAdmin(req)) return send(res, 401, { error: '需要管理员令牌。' });
  const item = store.items.find((x) => x.id === id);
  if (!item) return send(res, 404, { error: '没有这条反馈。' });
  const body = await readJson(req);
  const before = JSON.stringify(item);
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) return send(res, 400, { error: '状态只能是：' + STATUSES.join('、') });
    item.status = body.status;
  }
  if (body.reply !== undefined) {
    const r = str(body.reply, 1000);
    if (r !== item.reply) { item.reply = r; item.replyAt = r ? new Date().toISOString() : ''; }
  }
  if (body.version !== undefined) {
    const v = str(body.version, 20);
    if (v && !/^v\d+(\.\d+)*$/.test(v)) return send(res, 400, { error: '版本号格式应为 v0.2 这样的形式。' });
    item.version = v;
  }
  if (JSON.stringify(item) !== before) await persist();
  send(res, 200, { item: Object.assign(publicView(item), { ipHash: item.ipHash }) });
}

async function adminDelete(req, res, id) {
  if (!isAdmin(req)) return send(res, 401, { error: '需要管理员令牌。' });
  const i = store.items.findIndex((x) => x.id === id);
  if (i < 0) return send(res, 404, { error: '没有这条反馈。' });
  store.items.splice(i, 1);
  await persist();
  send(res, 200, { ok: true });
}

function adminList(req, res) {
  if (!isAdmin(req)) return send(res, 401, { error: '需要管理员令牌。' });
  send(res, 200, { items: store.items.slice().reverse().map((x) => Object.assign(publicView(x), { ipHash: x.ipHash })) });
}

function adminCsv(req, res) {
  if (!isAdmin(req)) return send(res, 401, { error: '需要管理员令牌。' });
  const head = ['编号', '地图', '条目', '类型', '评价维度', '内容', '参考链接', '昵称', '提交时间', '状态', '小组回复', '回复时间', '对应版本'];
  const rows = store.items.map((x) => [x.id, x.target.map, x.target.node, x.type, x.dim, x.content, x.link, x.nickname, x.createdAt, x.status, x.reply, x.replyAt, x.version]);
  const csv = '﻿' + [head].concat(rows).map((r) => r.map(csvCell).join(',')).join('\r\n');
  send(res, 200, csv, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="feedback-' + new Date().toISOString().slice(0, 10) + '.csv"'
  });
}

/* ---------------- 地图问答 ---------------- */
async function ask(req, res) {
  const ip = clientIp(req);
  const body = await readJson(req);
  const q = str(body.q, LIMITS.question + 1);
  if (!q) return send(res, 400, { error: '请输入问题。' });
  if (q.length > LIMITS.question) return send(res, 400, { error: '问题最多 ' + LIMITS.question + ' 字。' });
  const mode = core.MODES[body.mode] ? body.mode : 'explain';
  const focus = NODE_IDS.has(body.focus) ? body.focus : '';

  const cards = core.retrieve(MAP_DATA, INDEX, q, 6, focus);
  const context = cards.map((c) => c.id);
  if (!cards.length) return send(res, 200, { answer: '', cited: [], context, note: '地图里没有找到与这个问题相关的卡片。' });
  if (!AI_API_KEY) return send(res, 503, { error: '服务器尚未配置大模型，下面只列出相关卡片。', context });
  if (!rateLimit('ask:' + ip, 20, 60e3) || !rateLimit('ask:all', 400, 60 * 60e3)) {
    return send(res, 429, { error: '提问太频繁了，请稍后再试。', context });
  }

  const prompt = core.buildPrompt(MAP_DATA, mode, q, cards);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60e3);
  try {
    const r = await fetch(AI_BASE_URL + '/chat/completions', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AI_API_KEY },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.2,
        max_tokens: 900,
        messages: [{ role: 'system', content: prompt.system }, { role: 'user', content: prompt.user }]
      })
    });
    if (!r.ok) {
      console.error('大模型接口返回', r.status, (await r.text()).slice(0, 300));
      return send(res, 502, { error: '大模型服务暂时不可用（' + r.status + '）。下面列出相关卡片。', context });
    }
    const j = await r.json();
    let text = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    text = text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
    const v = core.validateCitations(text, context);
    send(res, 200, { answer: v.text, cited: v.cited, removed: v.removed, context, model: AI_MODEL });
  } catch (e) {
    console.error('调用大模型失败：', e.message);
    send(res, 504, { error: e.name === 'AbortError' ? '大模型响应超时。下面列出相关卡片。' : '调用大模型失败。下面列出相关卡片。', context });
  } finally {
    clearTimeout(timer);
  }
}

/* ---------------- 静态文件 ---------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.wav': 'audio/wav', '.wasm': 'application/wasm', '.mjs': 'text/javascript; charset=utf-8'
};

async function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === '/' || rel === '') rel = '/index.html';
  if (rel === '/admin') rel = '/admin.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, '禁止访问');
  try {
    const st = await fsp.stat(file);
    if (!st.isFile()) throw new Error('not file');
    const ext = path.extname(file).toLowerCase();
    const head = Object.assign({}, SECURITY_HEADERS, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : (rel.startsWith('/assets/') ? 'public, max-age=604800' : 'public, max-age=300'),
      'Accept-Ranges': 'bytes', 'Content-Length': st.size
    });
    // 按段读取：拖动录音进度条时浏览器会只要其中一段
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      const start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) return send(res, 416, '请求的范围无效', { 'Content-Range': 'bytes */' + st.size });
      res.writeHead(206, Object.assign(head, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 }));
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, head);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    send(res, 404, '页面不存在');
  }
}

/* ---------------- 路由 ---------------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname;
  try {
    if (p === '/api/health') return send(res, 200, { ok: true, version: MAP_DATA.meta.version, ai: Boolean(AI_API_KEY), admin: Boolean(ADMIN_TOKEN && ADMIN_TOKEN.length >= 16) });
    if (p === '/api/feedback' && req.method === 'GET') return listFeedback(req, res);
    if (p === '/api/feedback' && req.method === 'POST') return await createFeedback(req, res);
    if (p === '/api/ask' && req.method === 'POST') return await ask(req, res);
    if (p === '/api/admin/feedback' && req.method === 'GET') return adminList(req, res);
    if (p === '/api/admin/export.csv' && req.method === 'GET') return adminCsv(req, res);
    const m = p.match(/^\/api\/admin\/feedback\/(F-\d{4,})$/);
    if (m && req.method === 'PATCH') return await adminUpdate(req, res, m[1]);
    if (m && req.method === 'DELETE') return await adminDelete(req, res, m[1]);
    if (p.startsWith('/api/')) return send(res, 404, { error: '接口不存在。' });
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '不支持的请求方法');
    return await serveStatic(req, res, p);
  } catch (e) {
    const status = e.status || 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) send(res, status, { error: status === 500 ? '服务器内部错误。' : e.message });
  }
});

function loadDotEnv(file) {
  try {
    fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    });
  } catch (e) { /* 没有 .env 文件时使用系统环境变量 */ }
}

loadStore();
server.listen(PORT, HOST, () => {
  console.log('三张活地图已启动：http://localhost:' + PORT + '  （管理页：/admin）');
});
