// 生成交给 WorkBuddy 的两个文件夹：
//   workbuddy-site/   首次发布用：网页文件 + backend.js（连接云服务的唯一文件，未接通的模板）
//   workbuddy-update/ 更新已发布网站用：与上面相同，但【不含 backend.js】，避免覆盖 WorkBuddy 已经写好的云服务连接；
//                     附“更新清单.txt”（每个文件的大小和 SHA-256），让 WorkBuddy 核对替换是否完整。
// 识别模型（assets/model/，128 MB）不放进这两个文件夹，单独传，见更新步骤第 3 步。
// workbuddy-site/backend.js 如果已经接好云服务，重新生成时原样保留。
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
const pub = path.join(root, 'public');
const out = path.join(root, 'workbuddy-site');
const upd = path.join(root, 'workbuddy-update');
const version = require(path.join(pub, 'data.js')).meta.version;

const oldBackend = path.join(out, 'backend.js');
const kept = fs.existsSync(oldBackend) ? fs.readFileSync(oldBackend) : null;
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(pub, out, { recursive: true, filter: (src) => !/admin\.(html|js)$/.test(src) && !/assets[\\/]model([\\/]|$)/.test(src) });
// 云服务版本不用自带的管理页：反馈在 WorkBuddy 云服务的数据库管理界面处理
fs.writeFileSync(path.join(out, 'backend.js'), kept || fs.readFileSync(path.join(root, 'workbuddy', 'backend.js')));
const idx = path.join(out, 'index.html');
let html = fs.readFileSync(idx, 'utf8');
if (!html.includes('backend.js')) html = html.replace('<script src="app.js"></script>', '<script src="backend.js"></script>\n<script src="app.js"></script>');
fs.writeFileSync(idx, html);
['WorkBuddy发布步骤.md', 'WorkBuddy更新步骤.md'].forEach((f) => fs.writeFileSync(path.join(out, f), fs.readFileSync(path.join(root, 'workbuddy', f), 'utf8').replace(/\{\{版本\}\}/g, version)));

// 更新包
fs.rmSync(upd, { recursive: true, force: true });
fs.cpSync(out, upd, { recursive: true, filter: (src) => !/backend\.js$|WorkBuddy发布步骤\.md$/.test(src) });
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}
const files = walk(upd).filter((f) => !/\.md$/.test(f)).map((f) => path.relative(upd, f).split(path.sep).join('/')).sort();
const lines = files.map((f) => {
  const buf = fs.readFileSync(path.join(upd, f));
  return f + '\t' + buf.length + ' 字节\t' + crypto.createHash('sha256').update(buf).digest('hex');
});
fs.writeFileSync(path.join(upd, '更新清单.txt'),
  '网站版本：' + version + '\n' +
  '本文件夹用于更新【已经发布、已经接好云服务】的网站：用这里的文件替换项目里的同名文件。\n' +
  '不包含 backend.js —— 项目里现有的 backend.js（WorkBuddy 写好的云服务连接）必须保留，不能删除或替换。\n' +
  '替换完成后，项目里除 backend.js 和 WorkBuddy 自己新增的云服务文件外，下列文件应与本清单完全一致（共 ' + files.length + ' 个）：\n\n' +
  '文件\t大小\tSHA-256\n' + lines.join('\n') + '\n\n' +
  '旧版本中有、新版本已删除的文件（项目里如果还有，请删掉）：\n' +
  'assets/img/yunshan.jpg\nassets/img/qiuji.jpg\n\n' +
  '识别模型不在本清单里：assets/model/ 下的 manifest.json 和 part-00.bin 到 part-12.bin 共 14 个文件另外上传。\n');
console.log('已生成 ' + out);
console.log('已生成 ' + upd + '（' + files.length + ' 个网页文件，不含 backend.js）');
