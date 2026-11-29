/*
 * backend.js —— 网站与云服务之间唯一的连接文件（WorkBuddy 只需要改这个文件）
 * ---------------------------------------------------------------
 * 现在这个版本“没有连接任何服务”：网站可以正常浏览，反馈页会提示“尚未连接云数据库”，
 * 问津页只列出相关卡片。接入 WorkBuddy 云服务后，把下面三个函数实现出来即可。
 *
 * 约定（不要改函数名和返回格式）：
 *
 * 1. listFeedback() → Promise<数组>
 *    返回全部公开反馈。每条至少包含：
 *    { id, target_map, target_node, type, dim, content, link, nickname, created_at, status, reply, reply_at, version }
 *    （也可以用 target: { map, node }、createdAt、replyAt 这种写法，网站两种都认）
 *    不要返回任何内部管理字段。
 *
 * 2. submitFeedback(payload) → Promise<刚保存的那一条>
 *    payload = { target: { map, node }, type, dim, content, link, nickname }
 *    只允许写入这些字段。编号 id、时间 created_at、初始状态“待处理”必须由云端生成或强制设置，
 *    不能信任网页传来的值。保存成功后返回带 id 的完整记录；失败时抛出错误（网页会保留用户填写的内容）。
 *
 * 3. askModel({ system, user }) → Promise<字符串>
 *    把 system 和 user 两段文字原样发给大模型（OpenAI 兼容接口的 messages），返回回答文字。
 *    网页会自己做检索、拼提示词和引用校验，这一层只负责转发。
 *    实现方式：走云服务自带的「免密钥」大模型通道，模型 glm-5.2。
 *    —— 上游 API Key 由平台保存在云端，本文件与任何网页文件里都没有 Key，也没有上游接口地址，
 *       因此不存在“密钥被访客从网页源码里拿走”的问题。
 *    限制：单次文字总量 ≤ 20000 字、单次回答 ≤ 2048 token、90 秒超时、
 *          同一浏览器两次提问间隔 ≥ 10 秒、10 分钟内最多 8 次、同一时间只允许一个请求。
 *    失败时一律抛出错误，绝不返回编造的内容。
 *
 * 权限要求（必须在云数据库规则或云函数里落实，不能靠隐藏按钮）：
 *   - 访客只能新增反馈、读取公开字段；不能修改或删除任何反馈；
 *   - status（待处理 / 处理中 / 已处理）、reply、reply_at、version 只能由小组在云服务的数据库管理界面修改；
 *   - content 1–1000 字，nickname ≤ 20 字，link 只允许 http/https，并做基本的频率限制。
 *
 * ============================================================================
 * 本文件用到的云服务信息（重要：这里没有任何密码或密钥）
 * ----------------------------------------------------------------------------
 * 数据表：public.feedback（建在「本应用」的云数据库里，一个应用 = 一套独立环境，
 *         与别人的应用互相隔离。建表与权限的 SQL 由开通云服务后自动执行，不在本文件里。）
 *
 * 网页端只保存三个“公开配置”（由开通云服务时平台返回，本来就设计成可以放在网页里，
 * 不包含任何密钥，也不包含环境 id）：
 *   - endpoint        ：本应用数据接口的域名（发布域名，禁止手写成别的地址）
 *   - publishableKey  ：标明“这是哪个应用”的公开标识，本身没有任何权限
 *   - oauthRelayBaseUrl：登录中转地址（本站没有登录功能，仅按要求一并传入）
 * 真正的密钥、环境 id、管理员凭据全部留在云端，不会出现在任何网页文件里。
 *
 * 访问规则（在数据库里强制执行，网页改不改都没用）：
 *   1. 访客（含未登录者）对该表只有 SELECT 与 INSERT 两种权限，UPDATE / DELETE 被显式收回；
 *      就算有人直接在浏览器里手写请求，改、删两类操作也会被数据库拒绝（错误码 42501）。
 *   2. INSERT 权限只授予 7 个访客可填的列：target_map、target_node、type、dim、content、link、nickname；
 *      id、created_at、status、reply、reply_at、version 六列访客一个字也写不进去。
 *   3. 行级安全（RLS）已开启：
 *      - 读取策略：所有人可读全部行（反馈本来就是公开的）；
 *      - 新增策略：必须满足 内容 1–1000 字、昵称 ≤ 20 字、链接为 http(s)、
 *        状态为“待处理”、回复为空、回复时间为空、版本为空 才允许写入。
 *   4. 入库前还有一个数据库触发器，再次把 created_at 设为云端当前时间、status 设为“待处理”、
 *      reply / version 清空、reply_at 置空，并校验内容与频率，
 *      因此网页传来的任何状态、时间、编号都会被强制覆盖，不会被采信。
 *   5. status、reply、reply_at、version 由小组在云服务「数据库 → 数据」管理界面修改；
 *      那个入口使用的是平台管理角色（绕过行级安全），网页端的访客权限改不到这些列。
 *   6. 频率限制（两层）：
 *      - 页面层：同一浏览器 15 秒内只能提交 1 条、10 分钟内最多 5 条（仅防止误触，可被绕过）；
 *      - 数据库层（真正的限制）：触发器统计 60 秒内全站新增条数，超过 10 条直接拒绝；
 *        24 小时内内容完全相同的反馈也会被拒绝。
 * ============================================================================
 */
window.LiveMapBackend = (function () {
  'use strict';

  /* ---------- 云服务公开配置（开通后由平台返回，不含任何密钥） ---------- */
  var CFG = {
    endpoint: 'https://dialect-asr-20607.app.workbuddy.host',
    publishableKey: 'wbpk_tUkGgKCNELa8iEYMZ7HQat_I98qpUkjmHZRYFl6w9UU9CSlNlFdYZxk',
    oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth'
  };

  /* ---------- 常量 ---------- */
  var SDK_URL = 'https://cdn.jsdelivr.net/npm/@tencent-ai/workbuddy-cloud-sdk@dev/lib/index.global.js';
  var TABLE = 'feedback';
  var COLS = 'id,target_map,target_node,type,dim,content,link,nickname,created_at,status,reply,reply_at,version';
  var TYPES = ['内容错误', '解释不清', '来源问题', '使用问题', '其他建议'];
  var MAP_KEYS = ['domain', 'eco', 'cog'];   // 反馈对象的三张地图，另有 'site' 表示全站
  var MAX_CONTENT = 1000, MAX_NICK = 20, MAX_LINK = 300;
  var RL_KEY = 'livemap.fb.recent';
  var RL_GAP = 15 * 1000;            // 同一浏览器两次提交至少间隔 15 秒
  var RL_WIN = 10 * 60 * 1000;       // 10 分钟窗口
  var RL_MAX = 5;                    // 10 分钟内最多 5 条

  /* 大模型相关常量（key 本身不在本文件里，这里只有模型名与用量上限） */
  var MODEL_ID = 'glm-5.2';          // 必须存在于本应用的模型目录中，缺了就报错而不是换模型
  var ASK_MAX_CHARS = 20000;         // 单次提问（system + user）总字数上限
  var ASK_MAX_TOKENS = 1200;         // 单次回答长度上限（网页要求 350 字，留出思考与冗余）
  var ASK_TEMPERATURE = 0.6;
  var ASK_TIMEOUT = 90 * 1000;       // 90 秒还没结束就放弃
  var ASK_HARD_STOP = 8000;          // 回答正文超过 8000 字也直接收尾
  var ASK_KEY = 'livemap.ask.recent';
  var ASK_GAP = 10 * 1000;           // 同一浏览器两次提问至少间隔 10 秒
  var ASK_WIN = 10 * 60 * 1000;
  var ASK_MAX = 8;                   // 10 分钟内最多提问 8 次
  var asking = false;                // 同一时间只允许一个提问请求

  /* ---------- 小工具 ---------- */
  function txt(v) { return v == null ? '' : String(v); }
  function clean(v, max) {
    return txt(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  }
  function ctl(v) { return txt(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }

  function data_() {
    try { return (window.MAP_DATA || null); } catch (e) { return null; }
  }
  function validDims() {
    var d = data_();
    var list = d && d.review && d.review.dims;
    return Array.isArray(list) ? list.map(function (x) { return x.id; }) : [];
  }
  function validNode(map, node) {
    var d = data_();
    if (!node) return '';
    if (!d || !Array.isArray(d.nodes)) return /^[a-z0-9][a-z0-9-]{0,39}$/.test(node) ? node : '';
    var hit = d.nodes.filter(function (n) { return n.id === node && n.map === map; });
    return hit.length ? node : '';
  }
  function validType(v) { return TYPES.indexOf(v) >= 0 ? v : '其他建议'; }
  function validMap(v) { return MAP_KEYS.indexOf(v) >= 0 ? v : 'site'; }
  function validDim(v) {
    if (!v) return '';
    var ids = validDims();
    if (ids.length) return ids.indexOf(v) >= 0 ? v : '';
    return /^[a-z][a-z0-9-]{0,39}$/.test(v) ? v : '';
  }
  function validLink(v) {
    v = clean(v, MAX_LINK);
    if (!v) return '';
    try {
      var u = new URL(v);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('bad');
      return u.href.slice(0, MAX_LINK);
    } catch (e) {
      throw new Error('参考链接必须是 http:// 或 https:// 开头的完整网址。');
    }
  }

  /* ---------- 频率限制（页面层，只是第一层，数据库里还有真正的限制） ---------- */
  function readRecent() {
    var now = Date.now(), list = [];
    try { list = JSON.parse(window.localStorage.getItem(RL_KEY) || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    return list.filter(function (t) { return typeof t === 'number' && now - t < RL_WIN; });
  }
  function checkRate() {
    var now = Date.now(), list = readRecent();
    if (list.length && now - list[list.length - 1] < RL_GAP) {
      throw new Error('提交太频繁了，请稍等 ' + Math.ceil((RL_GAP - (now - list[list.length - 1])) / 1000) + ' 秒再提交。');
    }
    if (list.length >= RL_MAX) throw new Error('10 分钟内最多提交 ' + RL_MAX + ' 条反馈，请稍后再来。');
  }
  function markRate() {
    var list = readRecent();
    list.push(Date.now());
    try { window.localStorage.setItem(RL_KEY, JSON.stringify(list.slice(-RL_MAX))); } catch (e) { /* 无痕模式下忽略 */ }
  }

  /* ---------- 云服务客户端（只初始化一次） ---------- */
  var cloudPromise = null;
  function loadSdk() {
    if (window.WorkBuddyCloud && window.WorkBuddyCloud.createWorkBuddyCloud) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SDK_URL;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('云服务组件加载失败，请检查网络后刷新页面。')); };
      document.head.appendChild(s);
    });
  }
  function getCloud() {
    if (!CFG.endpoint || !CFG.publishableKey) {
      return Promise.reject(new Error('尚未连接云数据库'));
    }
    if (!cloudPromise) {
      cloudPromise = loadSdk().then(function () {
        if (!window.WorkBuddyCloud || !window.WorkBuddyCloud.createWorkBuddyCloud) {
          throw new Error('云服务组件加载失败，请刷新页面重试。');
        }
        var opts = { endpoint: CFG.endpoint, publishableKey: CFG.publishableKey };
        if (CFG.oauthRelayBaseUrl) opts.oauthRelayBaseUrl = CFG.oauthRelayBaseUrl;
        return window.WorkBuddyCloud.createWorkBuddyCloud(opts);
      }).catch(function (e) {
        cloudPromise = null;
        throw e;
      });
    }
    return cloudPromise;
  }

  /* ---------- 数据库错误 → 页面上能看懂的话 ---------- */
  var ERR = {
    '42501': '没有权限执行这个操作（访客只能提交新反馈）。',
    '42P01': '反馈表还没有在云服务中创建。',
    '23505': '这条反馈已经存在了。',
    '22001': '内容太长，请精简后再提交。',
    '23514': '内容不符合要求（字数、昵称长度或链接格式）。'
  };
  function dbError(e) {
    var code = txt(e && e.code);
    var msg = txt(e && e.message);
    if (code === 'P0001') return new Error(msg || '内容不符合要求，请修改后再提交。');
    if (code === '42501') return new Error(ERR['42501']);
    if (ERR[code]) return new Error(ERR[code]);
    if (Number(e && e.status) === 401) return new Error('云服务凭证不可用，请稍后重试。');
    return new Error('保存失败（' + (msg || '网络或服务错误') + '）');
  }

  /* ---------- 数据库里的一行 → 网页要的公开字段 ---------- */
  function toPublic(r) {
    r = r || {};
    var map = r.target_map || 'site';
    return {
      id: 'F-' + txt(r.id),
      target: { map: map, node: r.target_node || '' },
      target_map: map,
      target_node: r.target_node || '',
      type: r.type || '其他建议',
      dim: r.dim || '',
      content: txt(r.content),
      link: r.link || '',
      nickname: r.nickname || '',
      created_at: r.created_at || '',
      createdAt: r.created_at || '',
      status: r.status || '待处理',
      reply: r.reply || '',
      reply_at: r.reply_at || '',
      replyAt: r.reply_at || '',
      version: r.version || ''
    };
  }

  /* ---------- 1. listFeedback ---------- */
  function listFeedback() {
    return getCloud().then(function (c) {
      return c.database.from(TABLE)
        .select(COLS)
        .order('created_at', { ascending: false })
        .limit(300);
    }).then(function (res) {
      if (!res) throw new Error('云数据库没有返回结果');
      if (res.error) throw dbError(res.error);
      return (res.data || []).map(toPublic);
    });
  }

  /* ---------- 2. submitFeedback ---------- */
  function submitFeedback(payload) {
    payload = payload || {};
    var target = payload.target || {};

    // 取值与校验：不合规的直接拒绝，不合规的取值一律改成安全值
    var map = validMap(clean(target.map, 16));
    var node = map === 'site' ? '' : validNode(map, clean(target.node, 40));
    var type = validType(clean(payload.type, 20));
    var dim = validDim(clean(payload.dim, 40));
    var nick = clean(payload.nickname, MAX_NICK + 1);
    var content, link;

    if (nick.length > MAX_NICK) throw new Error('昵称最多 ' + MAX_NICK + ' 个字。');

    content = ctl(payload.content).trim();
    if (content.length < 1) throw new Error('请填写具体内容。');
    if (content.length > MAX_CONTENT) throw new Error('反馈内容最多 ' + MAX_CONTENT + ' 字，当前 ' + content.length + ' 字。');

    try { link = validLink(payload.link); } catch (e) { throw new Error(e.message); }

    checkRate();

    // 只写入访客可填的 7 个字段；id / created_at / status / reply / reply_at / version
    // 一律由云数据库生成或强制设置，这里一个都不传。
    var row = {
      target_map: map,
      target_node: node,
      type: type,
      dim: dim,
      content: content,
      link: link,
      nickname: nick
    };

    return getCloud().then(function (c) {
      return c.database.from(TABLE).insert([row]).select(COLS).single();
    }).then(function (res) {
      if (!res) throw new Error('云数据库没有返回保存结果');
      if (res.error) throw dbError(res.error);
      if (!res.data || !res.data.id) throw new Error('云数据库没有返回保存结果');
      markRate();
      return toPublic(res.data);
    });
  }

  /* ---------- 3. askModel：问津页的大模型问答 ---------- */
  /* 走云服务自带的「免密钥」通道：上游 API Key 由平台留在云端，
     本文件里只有模型名，没有任何 Key，也没有上游接口地址。 */

  /* 提问频率限制（页面层；云端还有应用级的额度与限流） */
  function askRecent() {
    var now = Date.now(), list = [];
    try { list = JSON.parse(window.localStorage.getItem(ASK_KEY) || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    return list.filter(function (t) { return typeof t === 'number' && now - t < ASK_WIN; });
  }
  function askCheck() {
    var now = Date.now(), list = askRecent();
    if (asking) throw new Error('上一次提问还在生成中，请稍候。');
    if (list.length && now - list[list.length - 1] < ASK_GAP) {
      throw new Error('提问太频繁了，请稍等 ' + Math.ceil((ASK_GAP - (now - list[list.length - 1])) / 1000) + ' 秒再问。');
    }
    if (list.length >= ASK_MAX) throw new Error('10 分钟内最多提问 ' + ASK_MAX + ' 次，请稍后再来。');
  }
  function askMark() {
    var list = askRecent();
    list.push(Date.now());
    try { window.localStorage.setItem(ASK_KEY, JSON.stringify(list.slice(-ASK_MAX))); } catch (e) { /* 无痕模式下忽略 */ }
  }

  /* 大模型错误 → 页面上能看懂的话（按错误码前缀分类，不暴露后端堆栈） */
  function llmError(e) {
    var code = txt(e && e.error && e.error.code) || txt(e && e.code);
    var msg = txt(e && e.error && e.error.message) || txt(e && e.message);
    var rid = txt(e && e.requestId);
    if (code.indexOf('request_') === 0) return new Error('模型请求参数有误（' + code + '）');
    if (code.indexOf('auth_') === 0) return new Error('云服务凭证或来源域名不匹配');
    if (code.indexOf('quota_') === 0) return new Error('本站大模型额度已用尽或被限流');
    if (code.indexOf('gateway_') === 0 || code.indexOf('model_') === 0) return new Error('模型服务暂时不可用');
    if (code.indexOf('internal_') === 0) return new Error('模型服务内部错误' + (rid ? '（请求号 ' + rid + '）' : ''));
    return new Error(msg || '网络或服务错误');
  }

  /* 提问前先在模型目录里确认 glm-5.2 可用；目录本身取不到时不拦截，交给真正的调用去决定 */
  var modelCheck = null;
  function ensureModel(c) {
    if (modelCheck) return modelCheck;
    modelCheck = Promise.resolve().then(function () {
      return c.llm.models.list();
    }).then(function (list) {
      var arr = Array.isArray(list) ? list : (list && Array.isArray(list.data) ? list.data : null);
      if (!arr) return true;
      if (!arr.length) throw new Error('这个应用当前没有可用的大模型');
      var hit = null;
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && arr[i].id === MODEL_ID) { hit = arr[i]; break; }
      }
      if (!hit) throw new Error('模型 ' + MODEL_ID + ' 不在这个应用的可用模型目录里');
      if (hit.disabled === true || hit.enabled === false) throw new Error('模型 ' + MODEL_ID + ' 当前被停用');
      return true;
    }).catch(function (e) {
      modelCheck = null;
      var m = txt(e && e.message);
      if (m && (m.indexOf('可用') >= 0 || m.indexOf('停用') >= 0)) throw e;
      return true;
    });
    return modelCheck;
  }

  /* 流式接收：只累积正文 delta，思考过程（reasoning_content）一概不收 */
  function pump(iter, out, deadline, stop) {
    return Promise.resolve().then(function () {
      return iter.next();
    }).then(function (step) {
      if (step.done) return out;
      var ch = step.value || {};
      var d = (ch.choices && ch.choices[0] && ch.choices[0].delta) || {};
      if (typeof d.content === 'string' && d.content) out.text += d.content;
      if (d.refusal) out.refusal = true;
      if (out.text.length >= ASK_HARD_STOP || Date.now() > deadline) {
        out.timedOut = Date.now() > deadline;
        stop();
        return out;
      }
      return pump(iter, out, deadline, stop);
    });
  }

  function askModel(p) {
    var controller = (typeof window.AbortController === 'function') ? new window.AbortController() : null;
    var aborted = false;
    var msgs = null;
    function stop() { aborted = true; if (controller) { try { controller.abort(); } catch (e) { /* 忽略 */ } } }
    function finish() {
      asking = false;
      if (controller) { try { controller.abort(); } catch (e) { /* 忽略 */ } }
    }

    // 整条链都走 Promise：任何一步失败都变成 rejected promise，不会同步抛出
    return Promise.resolve().then(function () {
      p = p || {};

      // 入站校验：提问内容先清掉控制字符，再限长，防止有人塞进超长文本或改写指令
      var system = ctl(p.system).trim();
      var user = ctl(p.user).trim();
      if (!system) throw new Error('缺少系统提示词。');
      if (!user) throw new Error('缺少提问内容。');
      if (system.length + user.length > ASK_MAX_CHARS) {
        throw new Error('本次内容过长（上限 ' + ASK_MAX_CHARS + ' 字）。');
      }
      msgs = [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ];

      askCheck();
      asking = true;
      return getCloud();
    }).then(function (c) {
      return ensureModel(c).then(function () {
        var opts = {
          model: MODEL_ID,
          messages: msgs,
          stream: true,                  // 只支持流式，非流式会在本地直接被拒
          temperature: ASK_TEMPERATURE,
          max_tokens: ASK_MAX_TOKENS
        };
        if (controller) opts.signal = controller.signal;
        return c.llm.chat.completions.create(opts);
      });
    }).then(function (iter) {
      return pump(iter, { text: '' }, Date.now() + ASK_TIMEOUT, stop);
    }).then(function (out) {
      if (out.timedOut) throw new Error('模型响应超时');
      // 模型可能把思考过程写进正文，这里去掉，网页端还会再处理一次
      var text = String(out.text || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      if (!text) throw new Error('模型这次没有给出内容');
      askMark();
      return text;
    }).then(null, function (e) {
      return Promise.reject(llmError(e));
    }).then(function (t) {
      finish();
      return t;
    }, function (e) {
      finish();
      throw e;
    });
    // 注：aborted 仅用于中断流式连接，不参与结果判断
  }

  return {
    listFeedback: listFeedback,
    submitFeedback: submitFeedback,
    askModel: askModel
  };
})();
