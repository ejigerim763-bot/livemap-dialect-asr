// 检查 data.js：id 唯一、关联与来源都存在、主线与更新记录引用有效。修改内容后运行 npm run check。
'use strict';
const D = require('../public/data.js');
const errors = [];
const ids = new Set();
D.nodes.forEach((n) => {
  if (ids.has(n.id)) errors.push('重复的 id：' + n.id);
  ids.add(n.id);
  if (!D.maps[n.map]) errors.push(n.id + '：未知地图 ' + n.map);
  else if (!D.maps[n.map].categories.some((c) => c.id === n.cat)) errors.push(n.id + '：未知分类 ' + n.cat);
  ['title', 'oneLine'].forEach((k) => { if (!n[k]) errors.push(n.id + '：缺少 ' + k); });
});
D.nodes.forEach((n) => {
  (n.links || []).forEach((l) => { if (!ids.has(l.to)) errors.push(n.id + ' → ' + l.to + '：关联目标不存在'); if (!l.why) errors.push(n.id + ' → ' + l.to + '：缺少关联理由'); });
  (n.sources || []).forEach((s) => { if (!D.sources[s]) errors.push(n.id + '：来源 ' + s + ' 未定义'); });
  (n.facts || []).forEach((f) => { if (f.src && !D.sources[f.src]) errors.push(n.id + '：事实来源 ' + f.src + ' 未定义'); });
  (n.learned || []).forEach((f) => { [f.src, f.src2].forEach((s) => { if (s && !D.sources[s]) errors.push(n.id + '：学习所得来源 ' + s + ' 未定义'); }); });
  (n.flow || []).forEach((b) => b.steps.forEach((st) => { if (!ids.has(st.n)) errors.push(n.id + '：关系线经过的卡片 ' + st.n + ' 不存在'); }));
  (n.courseRows || []).forEach((r) => { if (!ids.has(r.concept)) errors.push(n.id + '：课程表关联 ' + r.concept + ' 不存在'); });
  (n.routes || []).forEach((r) => { if (!ids.has(r.start)) errors.push(n.id + '：路线入口 ' + r.start + ' 不存在'); });
});
D.quest.steps.forEach((s) => { if (!ids.has(s.node)) errors.push('主线步骤 ' + s.node + ' 不存在'); });
D.review.tasks.forEach((t) => { if (!ids.has(t.start)) errors.push('互评任务入口 ' + t.start + ' 不存在'); });
const vers = new Set();
D.updates.forEach((u) => { if (vers.has(u.v)) errors.push('重复版本 ' + u.v); vers.add(u.v); });
if (D.updates[0].v !== D.meta.version) errors.push('meta.version（' + D.meta.version + '）与最新更新记录（' + D.updates[0].v + '）不一致');
const counts = {};
D.nodes.forEach((n) => { counts[n.map] = (counts[n.map] || 0) + 1; });
if (errors.length) { console.error('发现 ' + errors.length + ' 个问题：\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('数据检查通过：' + D.nodes.length + ' 张卡片', counts, '版本 ' + D.meta.version);
