// 生成 claude.ai 预览页要用的文件夹（反馈用预览页的共享存储，问地图用预览页的 AI）。
// 正式部署不需要它：正式版用 node server.js 或 workbuddy-site。
// 用法：node scripts/build-preview.js [输出文件夹]。发布时把文件夹里的文件按原来的相对路径上传。
'use strict';
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, '..', 'public');
const dest = path.resolve(process.argv[2] || path.join(__dirname, '..', 'preview'));
if (fs.existsSync(dest) && fs.readdirSync(dest).length && !fs.existsSync(path.join(dest, '.preview'))) {
  console.error('输出文件夹不是空的，也不是上次生成的预览，没有动它：' + dest); process.exit(1);
}
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(pub, dest, { recursive: true, filter: (src) => !/admin\.(html|js)$/.test(src) });
fs.writeFileSync(path.join(dest, '.preview'), '由 scripts/build-preview.js 生成，可以整个删掉重来。\n');
const idx = path.join(dest, 'index.html');
let html = fs.readFileSync(idx, 'utf8');
const about = '方言语音识别的三张地图：领域、生态、认知，画成一幅江南山水。可以沿八步主线浏览，听录音看几个模型写了什么字，也可以自己说一句杭州话、上海话或苏州话试试识别。';
html = html.replace(/(<title>[^<]*<\/title>)/, '$1\n<meta name="claude:search" content="' + about + '">');
html = html.replace('<script src="data.js"></script>', '<script>window.__PREVIEW__ = true;</script>\n<script src="data.js"></script>');
if (!html.includes('__PREVIEW__') || !html.includes('claude:search')) { console.error('index.html 的结构变了，没有找到要插入的位置'); process.exit(1); }
fs.writeFileSync(idx, html);
const files = []; (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (e.name !== '.preview') files.push(f); }); })(dest);
console.log('已生成预览文件夹：' + dest + '（' + files.length + ' 个文件，' + Math.round(files.reduce((a, f) => a + fs.statSync(f).size, 0) / 1048576) + ' MB）');
