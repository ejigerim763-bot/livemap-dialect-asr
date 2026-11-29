// 把网站打包成单个 HTML，用于 claude.ai 预览页（反馈用预览页的共享存储，问地图用预览页的 AI）。
// 正式部署不需要这个文件：正式版用 node server.js。
'use strict';
const fs = require('fs');
const path = require('path');
const pub = path.join(__dirname, '..', 'public');
const read = (f) => fs.readFileSync(path.join(pub, f), 'utf8');
const html = read('index.html');
const body = html.split('<!--APP-START-->')[1].split('<!--APP-END-->')[0];
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
// 预览页不能加载单独的文件：把图片和字体内联为 data URI
const MIME = { '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const inline = (txt) => txt.replace(/assets\/(img|fonts)\/[A-Za-z0-9_.-]+\.(jpg|png|woff2)/g, (m) => {
  const file = path.join(pub, m);
  if (!fs.existsSync(file)) return m;
  return 'data:' + MIME[path.extname(file)] + ';base64,' + fs.readFileSync(file).toString('base64');
});
const out = [
  '<title>方言里的 AI 耳朵</title>',
  '<meta name="claude:viewport-fit-sides" content="cover">',
  '<style>\n' + inline(read('styles.css')) + '\n</style>',
  inline(body.trim()),
  '<script>window.__PREVIEW__ = true;</script>',
  '<script>\n' + safe(read('data.js')) + '\n</script>',
  '<script>\n' + safe(read('core.js')) + '\n</script>',
  '<script>\n' + safe(inline(read('app.js'))) + '\n</script>'
].join('\n');
const dest = process.argv[2] || path.join(__dirname, '..', 'preview', 'index.html');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, out);
console.log('已生成预览文件：' + dest + '（' + Math.round(out.length / 1024) + ' KB）');
