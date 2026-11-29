/*
 * 浏览器与服务器共用的纯函数：检索、提示词、引用校验、字错误率。
 * 不访问网络，不读写文件。
 */
(function (root) {
  'use strict';

  function nodeText(n) {
    var parts = [n.title, n.oneLine, n.what, n.why];
    (n.facts || []).forEach(function (f) { parts.push(f.t); });
    (n.views || []).forEach(function (v) { parts.push(v); });
    (n.unknowns || []).forEach(function (u) { parts.push(u); });
    (n.understanding || []).forEach(function (u) { parts.push(u); });
    (n.learned || []).forEach(function (l) { parts.push(l.t); });
    if (n.steps) Object.keys(n.steps).forEach(function (k) { parts.push(n.steps[k]); });
    (n.routes || []).forEach(function (r) { parts.push(r.name + r.q); });
    (n.courseRows || []).forEach(function (r) { parts.push([r.req, r.ability, r.course, r.kind, r.practice].join(' ')); });
    (n.form || []).forEach(function (f) { parts.push(f.k + '：' + f.v); });
    return parts.filter(Boolean).join('\n');
  }

  var CJK = /[㐀-鿿]/;
  function tokens(str) {
    var out = [];
    var s = String(str || '').toLowerCase();
    var latin = s.match(/[a-z0-9][a-z0-9.\-]*/g) || [];
    latin.forEach(function (w) { if (w.length > 1) out.push(w); });
    var run = '';
    for (var i = 0; i <= s.length; i++) {
      var ch = s[i];
      if (ch && CJK.test(ch)) { run += ch; continue; }
      if (run) {
        for (var j = 0; j < run.length; j++) {
          if (j + 1 < run.length) out.push(run.substr(j, 2));
        }
        if (run.length === 1) out.push(run);
        run = '';
      }
    }
    return out;
  }

  var STOP = { '什么': 1, '怎么': 1, '为什么': 1, '一个': 1, '这个': 1, '哪些': 1, '可以': 1, '是否': 1, '我们': 1, '如何': 1, '怎样': 1 };

  function buildIndex(data) {
    var docs = data.nodes.map(function (n) {
      var tf = {};
      tokens(nodeText(n)).forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      var title = {};
      tokens(n.title + ' ' + n.oneLine).forEach(function (t) { title[t] = 1; });
      return { id: n.id, tf: tf, title: title };
    });
    var df = {};
    docs.forEach(function (d) { Object.keys(d.tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });
    return { docs: docs, df: df, N: docs.length };
  }

  function retrieve(data, index, query, k, focusId) {
    k = k || 6;
    var q = tokens(query).filter(function (t) { return !STOP[t]; });
    var byId = {};
    data.nodes.forEach(function (n) { byId[n.id] = n; });
    var scored = index.docs.map(function (d) {
      var s = 0;
      q.forEach(function (t) {
        if (!d.tf[t]) return;
        var idf = Math.log(1 + index.N / index.df[t]);
        s += (1 + Math.log(d.tf[t])) * idf;
        if (d.title[t]) s += 2 * idf;
      });
      return { id: d.id, s: s };
    }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; });

    var picked = [];
    function add(id) { if (id && byId[id] && picked.indexOf(id) < 0 && picked.length < k) picked.push(id); }
    add(focusId);
    scored.slice(0, Math.max(2, k - 2)).forEach(function (x) { add(x.id); });
    // 补充前两名的一跳邻居，让回答能沿关联展开
    picked.slice(0, 2).forEach(function (id) {
      (byId[id].links || []).forEach(function (l) { add(l.to); });
    });
    scored.forEach(function (x) { add(x.id); });
    return picked.map(function (id) { return byId[id]; });
  }

  var VERIFY = { checked: '已查来源', pending: '待核实', inferred: '推断' };

  function cardForPrompt(n, data) {
    var lines = ['[[' + n.id + ']] ' + n.title + '（' + data.maps[n.map].name + '；核实状态：' + (VERIFY[n.verify] || '未标') + (n.draft ? '；初稿' : '') + '）'];
    lines.push('一句话：' + n.oneLine);
    if (n.what) lines.push('说明：' + n.what);
    if (n.why) lines.push('与选题的关系：' + n.why);
    if (n.steps) {
      lines.push('分析：问题=' + n.steps.problem + '；方法=' + n.steps.method + '；依据=' + n.steps.evidence + '；当前判断=' + n.steps.judgment + '；尚存疑问=' + n.steps.open);
    }
    (n.facts || []).forEach(function (f) { lines.push('事实' + (f.verify === 'pending' ? '（待核实）' : '') + '：' + f.t); });
    (n.views || []).forEach(function (v) { lines.push('观点或推断：' + v); });
    (n.understanding || []).forEach(function (u) { lines.push('我们的理解：' + u); });
    (n.learned || []).forEach(function (l) { lines.push('学习所得' + (l.pending ? '（待核实）' : '') + '：' + l.t); });
    (n.unknowns || []).forEach(function (u) { lines.push('尚不知道：' + u); });
    (n.courseRows || []).forEach(function (r) { lines.push('课程关联：' + r.req + ' → ' + r.ability + ' → ' + r.course + '（' + r.kind + '）→ 实践：' + r.practice); });
    (n.links || []).forEach(function (l) { lines.push('关联 → [[' + l.to + ']]（' + l.rel + '）：' + l.why); });
    return lines.join('\n');
  }

  var MODES = {
    explain: { name: '解释', task: '用初学者能懂的话解释提问涉及的概念：它是什么、解决什么问题、和哪些条目有关。' },
    compare: { name: '比较', task: '比较提问中的两种技术、工具或方案：比较条件是什么、依据是什么、目前能下什么判断、局限在哪里。' },
    path: { name: '学习路径', task: '说明学习提问中的概念需要哪些基础、对应哪些课程或资源、学完可以尝试什么实践。课程名称若在卡片中标为待核实，必须照样标出。' },
    challenge: { name: '唱反调', task: '针对提问中的判断，找出它在什么条件下可能不成立、哪些证据可能推翻它、需要复查哪几张卡片。不要附和，要提出具体的反例或边界。' }
  };

  /* 提问或检索到的卡片里出现的术语，附上通俗解释（最多 8 条） */
  function glossaryFor(data, question, cards) {
    var list = data.glossary || [], ids = {};
    cards.forEach(function (c) { (c.terms || []).forEach(function (t) { ids[t] = 1; }); });
    return list.filter(function (g) {
      var names = g.term.replace(/[（）()]/g, '、').split('、').map(function (x) { return x.trim(); }).filter(Boolean);
      return names.some(function (nm) { return question.indexOf(nm) >= 0; }) || ids[g.id];
    }).slice(0, 8);
  }

  function buildPrompt(data, mode, question, cards) {
    var m = MODES[mode] || MODES.explain;
    var system = [
      '你是“' + data.meta.siteName + '”学习网站的地图助教。这个网站是一个大学课程小组作业，主题是“' + data.meta.topic + '”。',
      '规则：',
      '1. 只能依据下面提供的地图卡片回答。卡片没有写到的事实（课程、论文、人物、机构关系、数字），一律回答“地图里还没有依据”，不得自行补充。',
      '2. 每个句子末尾用 [[卡片id]] 标注依据，只能使用下面出现过的卡片 id。',
      '3. 区分事实、他人观点和推断；卡片中标为“待核实”或“推断”的内容，回答时保留这个标记。',
      '4. 用简体中文，分 2 到 5 个短段落，总长不超过 350 字。不要使用 Markdown 标题或表格。',
      '5. 你的回答不是事实证据，只是帮助读者找到相关卡片。',
      '6. 读者多是没有 AI 基础的大一同学：遇到术语先用一句通俗的话解释（可以借用下面“术语小词典”的说法），少用未解释的英文缩写。',
      '本次任务（' + m.name + '）：' + m.task
    ].join('\n');
    var user = '地图卡片：\n\n' + cards.map(function (c) { return cardForPrompt(c, data); }).join('\n\n');
    var gl = glossaryFor(data, question, cards);
    if (gl.length) user += '\n\n术语小词典（只用于解释说法，不是事实依据）：\n' + gl.map(function (g) { return g.term + '：' + g.plain; }).join('\n');
    user += '\n\n提问：' + question;
    return { system: system, user: user };
  }

  /* 删除不在上下文中的引用，返回清洗后的文本与有效引用 */
  function validateCitations(text, allowedIds) {
    var allowed = {};
    allowedIds.forEach(function (id) { allowed[id] = 1; });
    var cited = [];
    var removed = 0;
    var clean = String(text || '').replace(/\[\[([a-z0-9\-]+)\]\]/gi, function (m, id) {
      if (allowed[id]) { if (cited.indexOf(id) < 0) cited.push(id); return m; }
      removed++;
      return '';
    });
    return { text: clean, cited: cited, removed: removed };
  }

  /* 字错误率：按字符计算编辑距离并回溯对齐 */
  function normalizeForCer(s, opts) {
    s = String(s || '');
    if (!opts || opts.stripPunct !== false) s = s.replace(/[\s　-〿＀-／：-＠［-｀｛-･.,!?;:'"()\[\]{}\-_/\\~`@#$%^&*+=<>|]/g, '');
    return Array.from(s);
  }

  function cer(ref, hyp, opts) {
    var r = normalizeForCer(ref, opts), h = normalizeForCer(hyp, opts);
    var n = r.length, m = h.length;
    var d = [];
    for (var i = 0; i <= n; i++) { d.push(new Array(m + 1)); d[i][0] = i; }
    for (var j = 0; j <= m; j++) d[0][j] = j;
    for (i = 1; i <= n; i++) {
      for (j = 1; j <= m; j++) {
        var c = r[i - 1] === h[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j - 1] + c, d[i - 1][j] + 1, d[i][j - 1] + 1);
      }
    }
    var ops = [];
    i = n; j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1)) {
        ops.push({ op: r[i - 1] === h[j - 1] ? 'C' : 'S', ref: r[i - 1], hyp: h[j - 1] }); i--; j--;
      } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
        ops.push({ op: 'D', ref: r[i - 1], hyp: '' }); i--;
      } else {
        ops.push({ op: 'I', ref: '', hyp: h[j - 1] }); j--;
      }
    }
    ops.reverse();
    var count = { S: 0, D: 0, I: 0, C: 0 };
    ops.forEach(function (o) { count[o.op]++; });
    return {
      n: n, S: count.S, D: count.D, I: count.I, C: count.C,
      cer: n ? (count.S + count.D + count.I) / n : (m ? 1 : 0),
      ops: ops
    };
  }

  var api = {
    nodeText: nodeText, tokens: tokens, buildIndex: buildIndex, retrieve: retrieve,
    buildPrompt: buildPrompt, validateCitations: validateCitations, cer: cer, MODES: MODES, VERIFY: VERIFY
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LiveMapCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
