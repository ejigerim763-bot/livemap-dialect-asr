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
    if (n.widget === 'audio-lab' && typeof root !== 'undefined' && root.MAP_DATA && root.MAP_DATA.asrEval) {
      (root.MAP_DATA.asrEval.samples || []).forEach(function (s) {
        parts.push([s.title, s.dialect, s.refWu, s.smallOut, s.baseOut, s.analysis].join(' '));
      });
    }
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

  /* 免登录 / 无外部密钥时的零幻觉本地地图证据问答合成器：严格只用检索到的卡片原文与关联拼装并逐句附 [[id]] 引用 */
  function trimEndPunct(s) {
    return String(s || '').trim().replace(/[。；;！!？?\s]+$/, '');
  }
  function firstFact(c) {
    if (c.facts && c.facts.length) {
      var f = c.facts[0];
      return trimEndPunct(f.t) + (f.verify === 'pending' ? '（待核实）' : '');
    }
    if (c.learned && c.learned.length) {
      var l = c.learned[0];
      return trimEndPunct(l.t) + (l.pending ? '（待核实）' : '');
    }
    return '';
  }
  function localAnswer(data, mode, question, cards) {
    if (!cards || !cards.length) return { text: '', cited: [], removed: 0 };
    var byId = {};
    data.nodes.forEach(function (n) { byId[n.id] = n; });
    var allowed = cards.map(function (c) { return c.id; });
    var inCtx = {};
    allowed.forEach(function (id) { inCtx[id] = 1; });
    var gl = glossaryFor(data, question, cards);
    var paras = [];
    var c0 = cards[0], c1 = cards[1] || null, c2 = cards[2] || null;

    if (mode === 'challenge') {
      var claim = c0.steps ? c0.steps.judgment : c0.oneLine;
      paras.push('针对“' + c0.title + '”的核心判断（' + trimEndPunct(claim) + '），需要在具体边界条件下审视其是否成立 [[' + c0.id + ']]。');
      var doubts = [];
      if (c0.steps && c0.steps.open) doubts.push('尚存疑问与反例条件：' + trimEndPunct(c0.steps.open) + ' [[' + c0.id + ']]。');
      if (c0.views && c0.views.length) doubts.push('需注意其中包含推断成分：' + trimEndPunct(c0.views[0]) + ' [[' + c0.id + ']]。');
      if (c0.unknowns && c0.unknowns.length) doubts.push('目前地图明确标出的未知边界包括：' + trimEndPunct(c0.unknowns[0]) + ' [[' + c0.id + ']]。');
      if (!doubts.length && c0.understanding && c0.understanding.length > 1) {
        doubts.push(trimEndPunct(c0.understanding[c0.understanding.length - 1]) + ' [[' + c0.id + ']]。');
      }
      if (doubts.length) paras.push(doubts.slice(0, 2).join(''));
      var counter = cards.slice(1).find(function (x) { return x.id === 'c-case-boundary' || x.id === 'c-revision' || x.id === 'e-rel-coverage' || x.id === 'd-kespeech' || (x.views && x.views.length) || (x.steps && x.steps.open); }) || c1;
      if (counter) {
        var cw = (counter.steps && counter.steps.open) || (counter.views && counter.views[0]) || counter.oneLine;
        paras.push('对照关联条目“' + counter.title + '”可进一步交叉检验：' + trimEndPunct(cw) + ' [[' + counter.id + ']]。');
      }
    } else if (mode === 'compare') {
      var cmpCase = cards.find(function (x) { return x.steps && x.method === '对照比较'; });
      if (cmpCase) {
        paras.push('围绕这一比较问题，地图分析案例指出：' + trimEndPunct(cmpCase.steps.evidence) + ' [[' + cmpCase.id + ']]。');
        paras.push('在相同评测条件下的当前判断是：' + trimEndPunct(cmpCase.steps.judgment) + '；但需注意局限：' + trimEndPunct(cmpCase.steps.open) + ' [[' + cmpCase.id + ']]。');
      } else if (c1) {
        paras.push('对比两者定位：“' + c0.title + '”聚焦于' + trimEndPunct(c0.oneLine) + ' [[' + c0.id + ']]；而“' + c1.title + '”聚焦于' + trimEndPunct(c1.oneLine) + ' [[' + c1.id + ']]。');
        var f0 = firstFact(c0), f1 = firstFact(c1);
        if (f0 || f1) {
          paras.push((f0 ? '在依据层面，前者：' + f0 + ' [[' + c0.id + ']]。' : '') + (f1 ? '后者：' + f1 + ' [[' + c1.id + ']]。' : ''));
        }
      } else {
        paras.push('“' + c0.title + '”的核心要点是：' + trimEndPunct(c0.oneLine) + ' [[' + c0.id + ']]。');
      }
      var revCard = cards.find(function (x) { return x.id !== (cmpCase && cmpCase.id) && x.id !== c0.id && x.understanding && x.understanding.length; });
      if (revCard) paras.push('结合“' + revCard.title + '”的补充视角：' + trimEndPunct(revCard.understanding[0]) + ' [[' + revCard.id + ']]。');
    } else if (mode === 'path') {
      paras.push('学习“' + c0.title + '”（' + trimEndPunct(c0.oneLine) + '），建议按“先基础原理、再对应课程、最后小步动手”的顺序推进 [[' + c0.id + ']]。');
      var pathCard = cards.find(function (x) { return x.courseRows && x.courseRows.length; }) || byId['d-path'];
      if (pathCard && inCtx[pathCard.id]) {
        var rows = pathCard.courseRows.slice(0, 3).map(function (r) {
          return r.req + '可衔接' + r.course + '（' + r.kind + '，练手：' + r.practice + '）';
        });
        paras.push('对照学习路径表：' + rows.join('；') + ' [[' + pathCard.id + ']]。');
      } else if (c0.learn && c0.learn.length) {
        paras.push('对应学习入口：' + trimEndPunct(c0.learn.join('；')) + ' [[' + c0.id + ']]。');
      } else if (c1) {
        paras.push('相关前置与配套环节可衔接“' + c1.title + '”：' + trimEndPunct(c1.oneLine) + ' [[' + c1.id + ']]。');
      }
      var nextCard = cards.find(function (x) { return x.id === 'c-iao' || x.id === 'c-routes'; }) || c2 || c1;
      if (nextCard && nextCard.id !== c0.id) {
        paras.push('下一步可结合“' + nextCard.title + '”落实实践：' + trimEndPunct(nextCard.oneLine) + ' [[' + nextCard.id + ']]。');
      }
    } else {
      var termLead = gl.length ? '先用大白话理解“' + gl[0].term + '”：' + trimEndPunct(gl[0].plain) + '（好比' + trimEndPunct(gl[0].analogy) + '）[[' + c0.id + ']]。' : '';
      var body0 = (c0.understanding && c0.understanding[0]) || c0.what || c0.oneLine;
      paras.push(termLead + '在地图中，“' + c0.title + '”说明：' + trimEndPunct(body0) + ' [[' + c0.id + ']]。');
      var ff = firstFact(c0);
      if (ff) paras.push('可查证的依据是：' + ff + ' [[' + c0.id + ']]。');
      var relLink = (c0.links || []).find(function (l) { return inCtx[l.to]; });
      if (relLink && byId[relLink.to]) {
        paras.push('顺着地图关联看，它与“' + byId[relLink.to].title + '”构成“' + relLink.rel + '”关系（' + trimEndPunct(relLink.why) + '）[[' + c0.id + ']] [[' + relLink.to + ']]。');
      } else if (c1) {
        paras.push('与之密切相关的还有“' + c1.title + '”：' + trimEndPunct(c1.oneLine) + ' [[' + c1.id + ']]。');
      }
    }
    return validateCitations(paras.join('\n\n'), allowed);
  }

  var api = {
    nodeText: nodeText, tokens: tokens, buildIndex: buildIndex, retrieve: retrieve,
    buildPrompt: buildPrompt, validateCitations: validateCitations, localAnswer: localAnswer, cer: cer, MODES: MODES, VERIFY: VERIFY
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LiveMapCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
