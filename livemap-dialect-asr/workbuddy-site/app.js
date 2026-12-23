/* 三张活地图 · 前端（无框架、无依赖）。所有用户输入一律按纯文本渲染。 */
(function () {
  'use strict';

  var D = window.MAP_DATA;
  var C = window.LiveMapCore;
  var byId = {};
  D.nodes.forEach(function (n) { byId[n.id] = n; });
  var MAP_KEYS = ['domain', 'eco', 'cog'];
  /* 关系线：带 flow 字段的卡片不画成地点，而画成连接几股势力的江流色带。
   * FLOWS_AT[势力 id] = 流经它的关系线；FLOW_PAIR 记下已由关系线画出的两点，普通墨线不再重复画。 */
  var FLOWS = D.nodes.filter(function (n) { return n.flow; });
  var FLOWS_AT = {}, FLOW_PAIR = {};
  var GATE_CARD = 'e-rule-consent';
  FLOWS.forEach(function (f) {
    f.flow.forEach(function (b) {
      b.steps.forEach(function (st, i) {
        var list = FLOWS_AT[st.n] = FLOWS_AT[st.n] || [];
        if (list.indexOf(f) < 0) list.push(f);
        if (i) FLOW_PAIR[[b.steps[i - 1].n, st.n].sort().join('|')] = 1;
      });
    });
  });
  var LEVEL ={ unset: '理解：待组员标注', understood: '已初步理解', tried: '已经尝试', todo: '待深入学习' };
  var VERIFY = C.VERIFY;
  var TYPES = ['内容错误', '解释不清', '来源问题', '使用问题', '其他建议'];
  var STATUSES = ['待处理', '处理中', '已处理'];

  /* ---------- DOM 小工具 ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (k === 'dataset') Object.keys(v).forEach(function (d) { el.dataset[d] = v[d]; });
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function $(id) { return document.getElementById(id); }
  function fmtTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    function p(x) { return String(x).padStart(2, '0'); }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function safeHref(u) {
    try { var x = new URL(u); return (x.protocol === 'http:' || x.protocol === 'https:') ? x.href : null; } catch (e) { return null; }
  }
  function verHash(v) { return 'v-' + String(v).replace(/[^a-zA-Z0-9]/g, '-'); }
  function catName(n) {
    var c = D.maps[n.map].categories.find(function (x) { return x.id === n.cat; });
    return c ? c.name : '';
  }

  /* ---------- 后端适配：服务器模式 / 预览模式 / 离线 ---------- */
  var fb = { state: 'loading', items: [], error: '' };
  var listeners = [];
  function fbChanged() { listeners.forEach(function (f) { f(); }); }

  var Backend = window.__PREVIEW__ ? previewBackend() : (window.LiveMapBackend ? customBackend(window.LiveMapBackend) : serverBackend());

  /* 外接后端（例如 WorkBuddy 云服务）：只需实现 backend.js 中约定的几个函数，见该文件说明 */
  function customBackend(B) {
    function norm(x) {
      x = x || {};
      var t = x.target || { map: x.target_map || 'site', node: x.target_node || '' };
      return {
        id: String(x.id || ''), target: { map: t.map || 'site', node: t.node || '' }, type: x.type || '其他建议', dim: x.dim || '',
        content: String(x.content || ''), link: x.link || '', nickname: x.nickname || '匿名', createdAt: x.createdAt || x.created_at || '',
        status: STATUSES.indexOf(x.status) >= 0 ? x.status : '待处理', reply: x.reply || '', replyAt: x.replyAt || x.reply_at || '', version: x.version || ''
      };
    }
    var api = {
      name: 'custom',
      init: function () { return (B.init ? Promise.resolve(B.init()) : Promise.resolve()).then(function () { return api.refresh(); }); },
      refresh: function () {
        if (!B.listFeedback) { fb.state = 'error'; fb.error = '反馈功能尚未连接云数据库。'; fbChanged(); return Promise.resolve(); }
        if (!fb.items.length) fb.state = 'loading';
        return Promise.resolve().then(function () { return B.listFeedback(); }).then(function (list) {
          fb.items = (list || []).map(norm).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
          fb.state = 'ready'; fb.error = ''; fbChanged();
        }).catch(function (e) {
          fb.state = 'error'; fb.error = '反馈加载失败（' + (e && e.message || '网络或服务错误') + '）。这不代表没有反馈，请稍后重试。'; fbChanged();
        });
      },
      submit: function (payload) {
        if (!B.submitFeedback) return Promise.reject(new Error('反馈功能尚未连接云数据库'));
        return Promise.resolve().then(function () { return B.submitFeedback(payload); }).then(function (item) {
          if (!item || !item.id) throw new Error('云数据库没有返回保存结果');
          var it = norm(item); fb.items.unshift(it); fbChanged(); return it;
        });
      },
      canAdmin: function () { return false; },
      ask: function (mode, q, focus) {
        var cards = C.retrieve(D, INDEX, q, 6, focus), ids = cards.map(function (c) { return c.id; });
        if (!cards.length) return Promise.resolve({ answer: '', context: [], note: '地图里没有找到与这个问题相关的卡片。' });
        function fallbackLocal(reason) {
          var loc = C.localAnswer(D, mode, q, cards);
          return {
            answer: loc.text, cited: loc.cited, removed: 0, context: ids, local: true,
            note: '当前处于免登录本地证据模式' + (reason ? '（' + reason + '）' : '') + '：以下回答由本站引文引擎直接摘编自地图卡片原文与关联，不补充地图外信息。'
          };
        }
        if (!B.askModel) return Promise.resolve(fallbackLocal('未接入云端大模型'));
        var p = C.buildPrompt(D, mode, q, cards);
        return Promise.resolve().then(function () { return B.askModel({ system: p.system, user: p.user, mode: mode, question: q }); }).then(function (text) {
          var v = C.validateCitations(String(text || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(), ids);
          return { answer: v.text, cited: v.cited, removed: v.removed, context: ids };
        }).catch(function (e) {
          return fallbackLocal(e && e.message ? e.message.replace(/。$/, '') : '云端模型暂不可用');
        });
      }
    };
    return api;
  }

  function serverBackend() {
    var ok = false;
    return {
      name: 'server',
      init: function () {
        return fetch('api/health', { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('health ' + r.status);
          ok = true;
          return this.refresh();
        }.bind(this)).catch(function () {
          fb.state = 'error';
          fb.error = location.protocol === 'file:' ? '你是直接双击打开的网页文件，反馈功能需要通过服务器访问（运行 node server.js）。' : '无法连接反馈服务，请稍后刷新重试。';
          fbChanged();
        });
      },
      refresh: function () {
        fb.state = fb.items.length ? fb.state : 'loading';
        return fetch('api/feedback', { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        }).then(function (j) {
          fb.items = j.items || []; fb.state = 'ready'; fb.error = ''; fbChanged();
        }).catch(function () {
          fb.state = 'error'; fb.error = '反馈加载失败（网络或服务器错误）。这不代表没有反馈，请稍后重试。'; fbChanged();
        });
      },
      submit: function (payload) {
        return fetch('api/feedback', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || !j.item) throw new Error(j.error || ('保存失败（' + r.status + '）'));
            fb.items.unshift(j.item); fbChanged();
            return j.item;
          });
        });
      },
      canAdmin: function () { return false; },
      ask: function (mode, q, focus) {
        return fetch('api/ask', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: mode, q: q, focus: focus || '' })
        }).then(function (r) {
          return r.json().catch(function () { return { error: '服务器返回了无法解析的内容。' }; });
        }).catch(function () { return { error: '无法连接服务器。' }; });
      }
    };
  }

  function previewBackend() {
    var db = null, user = null, sample = null, uid = '', admin = false;
    var pub = {}, mod = {};
    function merge() {
      var list = [];
      Object.keys(pub).forEach(function (k) { (pub[k] || []).forEach(function (it) { list.push(it); }); });
      list = list.map(function (it) {
        var m = mod[it.id] || {};
        return Object.assign({}, it, { status: STATUSES.indexOf(m.status) >= 0 ? m.status : '待处理', reply: m.reply || '', replyAt: m.replyAt || '', version: m.version || '' });
      });
      list.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
      fb.items = list; fb.state = 'ready'; fbChanged();
    }
    return {
      name: 'preview',
      init: function () {
        if (!window.claude || !window.claude.use) { fb.state = 'error'; fb.error = '当前预览环境不提供共享存储。'; fbChanged(); return Promise.resolve(); }
        var timer = setTimeout(function () { if (fb.state === 'loading') { fb.state = 'error'; fb.error = '共享存储 10 秒内没有响应，请刷新重试。'; fbChanged(); } }, 10000);
        return Promise.all([window.claude.use('db'), window.claude.use('user'), window.claude.use('sample')]).then(function (r) {
          db = r[0]; user = r[1]; sample = r[2];
          if (!db || !user) { clearTimeout(timer); fb.state = 'error'; fb.error = '登录 claude.ai 后才能在预览中查看和提交反馈。'; fbChanged(); return; }
          return Promise.resolve(user.canEdit ? user.canEdit() : false).then(function (a) {
            admin = Boolean(a);
            return user.id();
          }).then(function (id) {
            uid = id;
            var got = 0;
            function ready() { got++; if (got >= 2) { clearTimeout(timer); merge(); } }
            db.collection('fb').onSnapshot(function (snap) {
              pub = {}; snap.docs.forEach(function (d) { var x = d.data() || {}; pub[d.id] = Array.isArray(x.items) ? x.items : []; });
              if (got >= 2) merge(); else ready();
            }, function (e) { clearTimeout(timer); fb.state = 'error'; fb.error = '反馈加载失败：' + (e && e.message || ''); fbChanged(); });
            db.collection('fbadmin').onSnapshot(function (snap) {
              mod = {}; snap.docs.forEach(function (d) { mod[d.id] = d.data() || {}; });
              if (got >= 2) merge(); else ready();
            }, function () { mod = {}; if (got < 2) ready(); });
          });
        }).catch(function (e) { clearTimeout(timer); fb.state = 'error'; fb.error = '共享存储不可用：' + (e && e.message || ''); fbChanged(); });
      },
      refresh: function () { return Promise.resolve(); },
      submit: function (payload) {
        if (!db || !uid) return Promise.reject(new Error('预览环境未连接共享存储，无法提交。'));
        var ref = db.doc('fb/' + uid);
        var item = {
          id: 'F-' + Date.now().toString(36).toUpperCase().slice(-6),
          target: payload.target, type: payload.type, dim: payload.dim || '', content: payload.content,
          link: payload.link || '', nickname: payload.nickname || '匿名', createdAt: new Date().toISOString()
        };
        return ref.get().then(function (snap) {
          var items = (snap.exists && snap.data() && Array.isArray(snap.data().items)) ? snap.data().items.slice() : [];
          items.push(item);
          return ref.set({ items: items });
        }).then(function () { return Object.assign({ status: '待处理', reply: '', version: '' }, item); });
      },
      canAdmin: function () { return admin; },
      adminUpdate: function (id, patch) {
        var data = { status: patch.status, reply: patch.reply, version: patch.version, replyAt: patch.reply ? new Date().toISOString() : '' };
        return db.doc('fbadmin/' + id).set(data);
      },
      ask: function (mode, q, focus) {
        var cards = C.retrieve(D, INDEX, q, 6, focus);
        var ids = cards.map(function (c) { return c.id; });
        if (!cards.length) return Promise.resolve({ answer: '', context: [], note: '地图里没有找到与这个问题相关的卡片。' });
        function fallbackPreview() {
          var loc = C.localAnswer(D, mode, q, cards);
          return { answer: loc.text, cited: loc.cited, removed: 0, context: ids, local: true, note: '当前预览环境使用本地地图证据摘编模式回答：' };
        }
        if (!sample) return Promise.resolve(fallbackPreview());
        var p = C.buildPrompt(D, mode, q, cards);
        return sample(p.system + '\n\n' + p.user, { cache: false }).then(function (r) {
          var v = C.validateCitations(String(r.text || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(), ids);
          return { answer: v.text, cited: v.cited, removed: v.removed, context: ids };
        }).catch(function (e) {
          if (e && e.code === 'rate_limited') return { error: '提问太频繁了，请稍后再试。', context: ids };
          return fallbackPreview();
        });
      }
    };
  }

  var INDEX = C.buildIndex(D);
  function retrieveIds(q, focus) { return C.retrieve(D, INDEX, q, 6, focus).map(function (c) { return c.id; }); }

  function openCount(nodeId) {
    return fb.items.filter(function (x) { return x.target && x.target.node === nodeId && x.status !== '已处理'; }).length;
  }

  /* ---------- 路由 ---------- */
  var view = $('view');
  var current = { route: '', map: '' };
  var pendingPrefill = null;
  var pendingAsk = null;
  var pendingCer = null;
  var NODE_ALIAS = { 'e-privacy': 'e-rule-consent', 'c-third': 'c-third-lens' };

  function parseHash() {
    var raw = decodeURIComponent((location.hash || '').replace(/^#/, '')).trim();
    if (raw.indexOf('n-') === 0) {
      var cand = NODE_ALIAS[raw.slice(2)] || raw.slice(2);
      if (byId[cand]) return { route: byId[cand].map, node: cand };
    }
    var direct = NODE_ALIAS[raw] || raw;
    if (byId[direct]) return { route: byId[direct].map, node: direct };
    if (raw.indexOf('fb-') === 0) return { route: 'feedback', fbId: raw.slice(3) };
    if (raw.indexOf('v-') === 0) return { route: 'updates', ver: raw };
    if (raw.indexOf('g-') === 0) return { route: 'glossary', term: raw };
    var at = /^atlas-([1-9])$/.exec(raw);
    if (at && D.quest.steps[at[1] - 1]) return { route: 'atlas', step: at[1] - 1 };
    if (raw.indexOf('k-') === 0) return { route: 'unknowns', key: raw };
    var known = ['home', 'atlas', 'domain', 'eco', 'cog', 'listen', 'compare', 'ask', 'updates', 'feedback', 'unknowns', 'review', 'glossary'];
    return { route: known.indexOf(raw) >= 0 ? raw : 'home' };
  }

  function onRoute() {
    var r = parseHash();
    if (r.node) {
      // 在卷首或舆图上打开详情时，保留原页面在下方
      var keep = (current.route === 'home' || current.route === 'atlas') && view.firstChild;
      if (current.route !== r.route && !keep) render(r.route, { noVT: true });
      openNode(r.node, { fromRouter: true });
      return;
    }
    if (!$('panel').hidden) closePanel({ silent: true });
    render(r.route, r);
  }

  /* 页面切换：支持 View Transitions 的浏览器里，新页面从点击处像墨滴一样晕开；不支持或减少动态效果时直接切换 */
  var firstRender = true;
  function render(route, opts) {
    opts = opts || {};
    var useVT = !firstRender && !opts.keepScroll && !opts.noVT && !REDUCE_MOTION && typeof document.startViewTransition === 'function' && current.route !== route;
    firstRender = false;
    if (useVT) {
      var done = false;
      var once = function () { if (!done) { done = true; doRender(route, opts); } };
      try {
        var vt = document.startViewTransition(once);
        // 视口变化等原因会中止动画：吞掉被拒绝的 promise，并确保页面照常切换
        [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function (pr) { if (pr && pr.catch) pr.catch(function () { once(); }); });
        return;
      } catch (e) { /* 回退到直接切换 */ }
    }
    doRender(route, opts);
  }
  function doRender(route, opts) {
    current.route = route;
    closeDrawer(true);
    document.querySelectorAll('.nav a, .drawer a[data-route], .tabbar a').forEach(function (a) {
      if (a.dataset.route === (route === 'compare' && !a.closest('.drawer') ? 'listen' : route)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    clear(view);
    var page;
    if (route === 'domain' || route === 'eco' || route === 'cog') page = renderMap(route);
    else if (route === 'atlas') page = renderAtlasPage(opts.step);
    else if (route === 'listen') page = Lab.listen();
    else if (route === 'compare') page = Lab.compare();
    else if (route === 'ask') page = renderAsk();
    else if (route === 'updates') page = renderUpdates(opts.ver);
    else if (route === 'feedback') page = renderFeedback(opts.fbId);
    else if (route === 'unknowns') page = renderUnknowns(opts.key);
    else if (route === 'review') page = renderReview();
    else if (route === 'glossary') page = renderGlossary(opts.term);
    else page = renderHome();
    view.appendChild(page);
    var titles = { home: '', atlas: '舆图', domain: '领域地图', eco: '生态地图', cog: '认知地图', listen: '试音 · 语音测试', compare: '实测对照面板', ask: '问津 · 问地图', updates: '修志 · 更新记录', feedback: '题跋 · 反馈与建议', unknowns: '存疑 · 未知清单', review: '观画 · 互评导览', glossary: '释名 · 术语词典' };
    document.title = (titles[route] ? titles[route] + ' · ' : '') + D.meta.siteName;
    if (!opts.keepScroll && !opts.fbId && !opts.ver && !opts.term && !opts.key) window.scrollTo(0, 0);
    if (!opts.keepScroll) revealIn(view);
  }

  /* 滚动显现：元素进入视口时由淡墨转浓（只加样式，不改内容；不支持或减少动态效果时什么都不做） */
  var REDUCE_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var revealIO = (!REDUCE_MOTION && 'IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }) : null;
  var REVEAL_SEL = '.page-head, .map-head, .section-head, .atlas, .gate, .quest, .ledger a, .stele, .fanli, .cat-head, .cards > .card, .deck, .gl-item, .vf, .unk-group, .fb-item, .tasks > div, .dims li, details.ver, .answer, .form, .sheet, .kq';
  function revealIn(root) {
    if (!revealIO || !root) return;
    var seen = new Map();
    root.querySelectorAll(REVEAL_SEL).forEach(function (el) {
      if (el.classList.contains('reveal')) return;
      var k = seen.get(el.parentNode) || 0; seen.set(el.parentNode, k + 1);
      el.style.setProperty('--d', Math.min(k, 8) * 70 + 'ms');
      el.classList.add('reveal');
      revealIO.observe(el);
    });
  }
  document.addEventListener('pointerdown', function (e) {
    document.documentElement.style.setProperty('--vt-x', e.clientX + 'px');
    document.documentElement.style.setProperty('--vt-y', e.clientY + 'px');
    // 点按处晕开一圈朱墨
    if (REDUCE_MOTION) return;
    var t = e.target.closest('.btn, .gate, .flip-btn, .mode-switch button, .filters button, .dr-link, .tabbar a, .tabbar button, .flip-turn, .card .open');
    if (!t) return;
    var rc = t.getBoundingClientRect(), sp = document.createElement('span'), sz = Math.max(rc.width, rc.height) * 2.2;
    sp.className = 'ink-ripple';
    sp.style.width = sp.style.height = sz + 'px';
    sp.style.left = (e.clientX - rc.left - sz / 2) + 'px'; sp.style.top = (e.clientY - rc.top - sz / 2) + 'px';
    t.appendChild(sp);
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 750);
  }, true);

  function go(hash) {
    if (location.hash === '#' + hash) onRoute(); else location.hash = hash;
  }

  var Lab = window.LiveMapLab({ h: h, D: D, C: C, go: go, pageHead: function () { return pageHead.apply(null, arguments); } });

  /* ---------- 首页与舆图 ---------- */
  var MAP_GLYPH = { domain: '山', eco: '水', cog: '亭' };
  var MAP_POETIC = { domain: '知识群山', eco: '人物江湖', cog: '观心之亭' };
  var CN_NUM = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖', '拾'];
  var SEAL = { checked: '有据', pending: '待考', inferred: '推断' };
  var IMG = {
    domain: { src: 'assets/img/jiangnan.jpg', cap: '石涛《江南春霭图》（1697）' },
    eco: { src: 'assets/img/yebo.jpg', cap: '佚名《早秋夜泊图》（南宋，杭州西湖城门）' },
    cog: { src: 'assets/img/linbu.jpg', cap: '杜堇《林逋月下吟》（明，林逋隐居西湖孤山）' }
  };
  function shortName(n) {
    if (n.short) return n.short;
    var t = n.title.replace(/^(案例|关系专题|典型任务|实践|会议)：/, '').replace(/[（(].*$/, '');
    t = t.split(/[：:]/)[0];
    // 按显示宽度截断：汉字算 1，拉丁字母和空格约算 0.55
    var w = 0, out = '';
    for (var i = 0; i < t.length; i++) {
      w += /[\x00-\x7f]/.test(t[i]) ? 0.55 : 1;
      if (w > 9) return out.replace(/\s+$/, '') + '…';
      out += t[i];
    }
    return out;
  }

  /* 墨色声纹：音节一样起伏的笔触，像远山。减少动态效果时只画一帧。 */
  function voiceprint(canvas) {
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t0 = performance.now(), ink = '#222', seal = '#b0362b';
    function readColors() {
      var cs = getComputedStyle(document.documentElement);
      ink = cs.getPropertyValue('--ink').trim() || ink; seal = cs.getPropertyValue('--seal').trim() || seal;
    }
    function frame(now) {
      if (!canvas.isConnected) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, hgt = canvas.clientHeight;
      if (!w || !hgt) { requestAnimationFrame(frame); return; }
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, hgt);
      var t = (now - t0) / 1000, gap = 4, bw = 3, n = Math.floor(w / (bw + gap));
      for (var i = 0; i < n; i++) {
        var x = i / n;
        var syll = Math.max(0, Math.sin(x * Math.PI * 6 - t * 1.1)) * 0.7 + 0.3;
        var env = Math.pow(Math.sin(Math.PI * x), 0.8) * syll;
        var v = Math.abs(Math.sin(i * 0.57 + t * 2.6) * 0.55 + Math.sin(i * 0.21 - t * 1.5) * 0.35 + Math.sin(i * 1.9 + t * 4) * 0.1);
        var bh = Math.max(2, env * v * hgt * 0.95);
        ctx.globalAlpha = 0.25 + 0.65 * env;
        ctx.fillStyle = (Math.abs(x - 0.5) < 0.012) ? seal : ink;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(i * (bw + gap), hgt - bh, bw, bh, 1.5); else ctx.rect(i * (bw + gap), hgt - bh, bw, bh);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(frame);
    }
    readColors();
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);
    window.addEventListener('lm-theme', readColors);
    requestAnimationFrame(frame);
  }

  /* ---------- 江南舆图：三张地图合为一幅 ---------- */
  var ANCH = {
    domain: { course: [250, 205], task: [450, 265], concept: [640, 200], method: [655, 440], tool: [250, 480], data: [470, 545] },
    eco: { open: [900, 250], commerce: [900, 760], folk: [1400, 850], river: [950, 900], relation: [1290, 705] },
    cog: { lens: [1215, 175], case: [1415, 300], growth: [1190, 440], revision: [1440, 505] }
  };
  /* 手工排布的地点坐标（视图 1600×1000）。新增卡片不必在这里登记：没有坐标的会按分类自动放置。 */
  var POS = {
    'd-path': [210, 170], 'd-task-hz': [395, 190], 'd-features': [590, 150], 'd-wenet': [165, 305], 'd-why-hard': [345, 300],
    'd-target': [525, 280], 'd-tone': [690, 235], 'd-cer': [225, 430], 'd-e2e': [440, 410], 'd-ssl': [640, 370],
    'd-funasr': [150, 560], 'd-whisper': [320, 560], 'd-pseudo': [480, 540], 'd-finetune': [625, 490], 'd-kaldi': [245, 680],
    'd-wenetspeech-wu': [520, 665], 'd-kespeech': [365, 775],
    'e-aslp': [935, 150], 'e-openai': [965, 300], 'e-hf': [880, 560], 'e-cloud-asr': [1010, 640],
    'e-arxiv': [835, 965], 'e-interspeech': [1010, 925], 'e-waytoagi': [1165, 965],
    'e-rule-consent': [1515, 690], 'e-yubao': [1500, 935],
    'e-wenet-community': [800, 255], 'e-iflytek': [760, 780], 'e-datatang': [1180, 700], 'e-speakers': [1290, 905],
    'c-system': [1140, 290], 'c-develop': [1310, 255], 'c-third-lens': [1480, 300], 'c-case-define': [1170, 400],
    'c-case-compare': [1360, 390], 'c-case-boundary': [1510, 435], 'c-routes': [1130, 520], 'c-iao': [1290, 510],
    'c-habits': [1460, 545], 'c-revision': [1300, 620]
  };
  function atlasLayout() {
    var pos = {};
    MAP_KEYS.forEach(function (k) {
      D.maps[k].categories.forEach(function (c, ci) {
        var list = D.nodes.filter(function (n) { return n.map === k && n.cat === c.id && !n.flow; });
        var a = ANCH[k][c.id] || [800, 500];
        var auto = list.filter(function (n) { return !POS[n.id]; });
        list.forEach(function (n) {
          if (POS[n.id]) { pos[n.id] = POS[n.id]; return; }
          var i = auto.indexOf(n), ang = (i / Math.max(1, auto.length)) * Math.PI * 2 + ci;
          pos[n.id] = [Math.round(a[0] + Math.cos(ang) * 60), Math.round(a[1] + 60 + Math.sin(ang) * 40)];
        });
      });
    });
    return pos;
  }
  function seeded(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function ridgePath(cx, base, w, hgt, r) {
    var n = 10, pts = [];
    for (var i = 0; i <= n; i++) {
      var tt = i / n, env = Math.pow(Math.sin(Math.PI * tt), 1.3);
      pts.push([cx - w / 2 + w * tt, base - env * hgt * (0.55 + 0.45 * r())]);
    }
    var d = 'M' + pts[0][0] + ',' + base + ' L' + pts[0][0] + ',' + pts[0][1];
    for (i = 1; i < pts.length; i++) {
      var mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2;
      d += ' Q' + pts[i - 1][0] + ',' + pts[i - 1][1] + ' ' + mx + ',' + my;
    }
    return d + ' L' + pts[n][0] + ',' + base + ' Z';
  }

  /* focus：只看一张地图时，把视野收拢到这张地图的地点，其他两图淡出 */
  function focusBox(pos, key) {
    var xs = [], ys = [];
    D.nodes.forEach(function (n) { if (n.map === key && pos[n.id]) { xs.push(pos[n.id][0]); ys.push(pos[n.id][1]); } });
    var x0 = Math.max(0, Math.min.apply(null, xs) - 110), x1 = Math.min(1600, Math.max.apply(null, xs) + 110);
    var y0 = Math.max(0, Math.min.apply(null, ys) - 80), y1 = Math.min(1000, Math.max.apply(null, ys) + 70);
    return [x0, y0, x1 - x0, y1 - y0];
  }

  function renderAtlas(compact, focus) {
    var NS = 'http://www.w3.org/2000/svg';
    function s(tag, attrs, text) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) el.setAttribute(k, attrs[k]); });
      if (text != null) el.textContent = text;
      return el;
    }
    var pos = atlasLayout();
    var box = focus ? focusBox(pos, focus) : [0, 0, 1600, 1000];
    var svg = s('svg', { viewBox: box.join(' '), class: 'atlas-svg' + (focus ? ' focus focus-' + focus : ''), role: 'group',
      'aria-label': focus ? D.maps[focus].name + '的舆图：' + MAP_GLYPH[focus] + '一带的地点和它们之间的关联。' : '江南舆图：三张地图合为一幅。山为领域，水为生态，亭为认知。' });
    if (focus) { svg.style.maxWidth = Math.round(box[2] * 1.35) + 'px'; svg.style.margin = '0 auto'; } // 放大不超过 1.35 倍，字不至于过大
    var defs = s('defs');
    ['wash-domain', 'wash-far', 'wash-cog'].forEach(function (id) {
      var g = s('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1, class: id });
      g.appendChild(s('stop', { offset: '0' })); g.appendChild(s('stop', { offset: '1' }));
      defs.appendChild(g);
    });
    svg.appendChild(defs);

    // 远山（米家云山的意思）
    var r = seeded(7);
    var far = s('g', { class: 'far' });
    [[260, 260, 520, 170], [700, 230, 520, 150], [1180, 210, 560, 140], [1500, 250, 380, 120]].forEach(function (m) { far.appendChild(s('path', { d: ridgePath(m[0], m[1], m[2], m[3], r), fill: 'url(#wash-far)' })); });
    svg.appendChild(far);

    // 水：江流
    var riverD = 'M790,0 C900,170 760,290 880,420 S640,620 770,770 S1120,930 1320,850 S1500,770 1600,800';
    svg.appendChild(s('path', { d: riverD, class: 'river' }));
    svg.appendChild(s('path', { d: riverD, class: 'river-core' }));
    for (var w = 0; w < 26; w++) {
      var rx = 640 + r() * 900, ry = 600 + r() * 360;
      svg.appendChild(s('path', { d: 'M' + rx + ',' + ry + ' q10,-6 20,0 t20,0', class: 'ripple' }));
    }

    // 山：领域群山
    var mts = s('g', { class: 'mts' });
    [[230, 380, 380, 260], [470, 350, 380, 290], [660, 420, 300, 300], [250, 720, 420, 250], [520, 730, 380, 260], [610, 860, 300, 180]].forEach(function (m) {
      mts.appendChild(s('path', { d: ridgePath(m[0], m[1], m[2], m[3], r), fill: 'url(#wash-domain)', class: 'mt' }));
    });
    svg.appendChild(mts);
    // 亭：观心之岛
    svg.appendChild(s('path', { d: 'M1050,640 C1070,500 1140,300 1300,230 C1440,180 1580,260 1585,420 C1590,560 1480,650 1300,665 C1180,672 1060,690 1050,640 Z', fill: 'url(#wash-cog)', class: 'isle' }));

    // 区域大字（可点击进入各图）
    // [地图, 大字 x, 大字 y, 字号, 名称 x, 名称 y]
    [['domain', 40, 965, 200, 255, 955], ['eco', 1235, 960, 190, 1240, 868], ['cog', 1415, 168, 170, 1075, 62]].forEach(function (z) {
      var k = z[0], m = D.maps[k];
      var a = s('a', { href: '#' + k, class: 'region region-' + k, 'aria-label': '进入' + m.name });
      a.appendChild(s('text', { x: z[1], y: z[2], class: 'region-glyph', 'font-size': z[3] }, MAP_GLYPH[k]));
      a.appendChild(s('text', { x: z[4], y: z[5], class: 'region-name' }, MAP_POETIC[k] + ' · ' + m.name + ' →'));
      svg.appendChild(a);
    });

    // 关联：墨线
    var edges = s('g', { class: 'edges' }), seen = {}, edgeEls = [], held = null;
    function offAll() {
      svg.classList.remove('focusing');
      svg.querySelectorAll('.on, .near').forEach(function (x) { x.classList.remove('on'); x.classList.remove('near'); });
      if (held != null) holdStep(held);
    }
    function edgeOn(e) {
      offAll();
      svg.querySelectorAll('.on, .near').forEach(function (x) { x.classList.remove('on'); x.classList.remove('near'); });
      svg.classList.add('focusing'); e.classList.add('on');
      [e.dataset.a, e.dataset.b].forEach(function (id) { nodeEls[id].classList.add('near'); });
      showEdge(e.dataset.a, e.dataset.b);
    }
    function holdStep(i) {
      var id = D.quest.steps[i].node, nx = D.quest.steps[i + 1];
      svg.classList.add('focusing');
      edgeEls.forEach(function (e) {
        var hit = e.dataset.a === id || e.dataset.b === id;
        e.classList.toggle('on', hit);
        if (hit) nodeEls[e.dataset.a === id ? e.dataset.b : e.dataset.a].classList.add('near');
      });
      lightFlows(flows, id);
      nodeEls[id].classList.add('on');
      if (nx) nodeEls[nx.node].classList.add('near');
    }
    D.nodes.forEach(function (n) {
      if (!pos[n.id]) return; // 关系线另画
      (n.links || []).forEach(function (l) {
        var key = [n.id, l.to].sort().join('|');
        if (seen[key] || !pos[l.to] || FLOW_PAIR[key]) return; seen[key] = 1;
        var p = pos[n.id], q = pos[l.to], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.sqrt(dx * dx + dy * dy) || 1, bend = Math.min(80, len * 0.18);
        var cx = mx - dy / len * bend, cy = my + dx / len * bend;
        var cross = n.map !== byId[l.to].map;
        var e = s('path', { d: 'M' + p[0] + ',' + p[1] + ' Q' + cx + ',' + cy + ' ' + q[0] + ',' + q[1], class: 'edge' + (cross ? ' cross' : '') + (l.inferred ? ' inferred' : '') });
        e.dataset.a = n.id; e.dataset.b = l.to;
        if (STEP_PAIR[key] != null) e.classList.add('quest');
        edges.appendChild(e); edgeEls.push(e);
        // 墨线太细，另铺一条看不见的宽线接鼠标和手指
        var hit = s('path', { d: e.getAttribute('d'), class: 'edge-hit' });
        hit.appendChild(s('title', {}, n.title + ' → ' + byId[l.to].title + '：' + l.why));
        hit.addEventListener('mouseenter', function () { edgeOn(e); });
        hit.addEventListener('mouseleave', offAll);
        hit.addEventListener('click', function () { edgeOn(e); });
        edges.appendChild(hit);
      });
    });
    svg.appendChild(edges);
    var flows = drawFlows(s, pos);
    if (focus && focus !== 'eco') flows.layer.classList.add('dim');
    svg.appendChild(flows.layer);

    // 主线：朱笔路线
    var qpts = D.quest.steps.map(function (st) { return pos[st.node]; });
    var qd = 'M' + qpts[0][0] + ',' + qpts[0][1];
    for (var qi = 1; qi < qpts.length; qi++) {
      var p0 = qpts[qi - 1], p1 = qpts[qi];
      qd += ' Q' + ((p0[0] + p1[0]) / 2 + (p1[1] - p0[1]) * 0.15) + ',' + ((p0[1] + p1[1]) / 2 - (p1[0] - p0[0]) * 0.15) + ' ' + p1[0] + ',' + p1[1];
    }
    svg.appendChild(s('path', { d: qd, class: 'route' }));
    var leg = s('path', { d: '', class: 'route-leg' });
    svg.appendChild(leg);
    var legs = qd.split(' Q');
    function legOf(i) { // 第 i 站走到下一站的那一段
      if (i == null || i >= qpts.length - 1) return '';
      return 'M' + qpts[i][0] + ',' + qpts[i][1] + ' Q' + legs[i + 1];
    }

    // 地点
    var note = h('div', { class: 'atlas-note', 'aria-live': 'polite' });
    function showNote(n) {
      clear(note);
      if (!n) { note.appendChild(h('p', { class: 'muted', text: focus ? '这是' + D.maps[focus].name + '在舆图上的一角。把鼠标移到地点上看简介，点击打开详情；淡色的是另外两张地图的地点，墨线连到它们。' : '把鼠标移到地点上看简介，点击打开详情；点“山、水、亭”大字进入整张地图。点墨线可以看它为什么连着这两张卡片。' })); return; }
      note.appendChild(h('div', { class: 'note-top' }, h('span', { class: 'chip map-' + n.map, text: MAP_GLYPH[n.map] + ' · ' + catName(n) }), (n.plain ? null : h('span', { class: 'seal-sm s-' + n.verify, text: SEAL[n.verify] }))));
      note.appendChild(h('b', { text: n.title }));
      note.appendChild(h('p', { text: n.oneLine }));
    }
    function showEdge(a, b) {
      clear(note);
      linksBetween(a, b).forEach(function (x) { note.appendChild(inkRow(x)); });
    }
    var nodesG = s('g', { class: 'places' });
    var questIdx = {};
    D.quest.steps.forEach(function (st, i) { questIdx[st.node] = i; });
    var nodeEls = {};
    D.nodes.forEach(function (n) {
      if (n.flow) return;
      var p = pos[n.id];
      var g = s('g', { class: 'place p-' + n.map + (focus && n.map !== focus ? ' dim' : '') + ' fadein', tabindex: focus && n.map !== focus ? '-1' : '0', role: 'button', 'aria-label': D.maps[n.map].name + '：' + n.title, transform: 'translate(' + p[0] + ',' + p[1] + ')' });
      g.dataset.id = n.id;
      g.style.animationDelay = (0.25 + (pos[n.id][0] / 1600) * 1.1).toFixed(2) + 's'; // 自左向右依次显现
      if (n.map === 'cog') {
        g.appendChild(s('path', { d: 'M-15,-3 Q0,-16 15,-3 L11,-3 L11,9 L7,9 L7,-1 L-7,-1 L-7,9 L-11,9 L-11,-3 Z', class: 'mark' }));
      } else if (n.map === 'eco') {
        g.appendChild(s('rect', { x: -8, y: -8, width: 16, height: 16, rx: 3, transform: 'rotate(45)', class: 'mark' }));
      } else {
        g.appendChild(s('path', { d: 'M0,-12 L11,8 L-11,8 Z', class: 'mark' }));
      }
      g.appendChild(s('circle', { r: 22, class: 'hit' }));
      var label = s('text', { x: 0, y: 28, class: 'lbl', 'text-anchor': 'middle' }, shortName(n));
      g.appendChild(label);
      if (questIdx[n.id] != null) {
        var sg = s('g', { class: 'qseal', transform: 'translate(14,-26)' });
        sg.appendChild(s('rect', { x: -11, y: -11, width: 22, height: 22, rx: 3 }));
        sg.appendChild(s('text', { x: 0, y: 6, 'text-anchor': 'middle' }, CN_NUM[questIdx[n.id]]));
        g.appendChild(sg);
      }
      var c = openCount(n.id);
      if (c) g.appendChild(s('circle', { cx: -14, cy: -14, r: 5, class: 'fbdot' }));
      g.appendChild(s('title', {}, n.title));
      function on() {
        svg.querySelectorAll('.on, .near').forEach(function (x) { x.classList.remove('on'); x.classList.remove('near'); });
        svg.classList.add('focusing');
        g.classList.add('on');
        edgeEls.forEach(function (e) {
          var hit = e.dataset.a === n.id || e.dataset.b === n.id;
          e.classList.toggle('on', hit);
          if (hit) { var other = e.dataset.a === n.id ? e.dataset.b : e.dataset.a; if (nodeEls[other]) nodeEls[other].classList.add('near'); }
        });
        lightFlows(flows, n.id);
        showNote(n);
      }
      g.addEventListener('mouseenter', on); g.addEventListener('focus', on);
      g.addEventListener('mouseleave', offAll); g.addEventListener('blur', offAll);
      g.addEventListener('click', function () { openerEl = g; go('n-' + n.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openerEl = g; go('n-' + n.id); } });
      nodeEls[n.id] = g;
      nodesG.appendChild(g);
    });
    svg.appendChild(nodesG);
    if (!(focus && focus !== 'eco')) svg.appendChild(flows.gates);
    wireFlows(svg, flows, nodeEls, showNote);

    // 题签
    var cart = s('g', { class: 'cartouche', transform: 'translate(70,36)' });
    cart.appendChild(s('rect', { x: -26, y: 0, width: 52, height: 250, class: 'cart-bg' }));
    cart.appendChild(s('text', { x: 0, y: 18, class: 'vtext cart-title' }, '江南声景舆图'));
    var seal = s('g', { transform: 'translate(0,282)', class: 'cart-seal' });
    seal.appendChild(s('rect', { x: -20, y: -20, width: 40, height: 40, rx: 4 }));
    seal.appendChild(s('text', { x: 0, y: -2, 'text-anchor': 'middle' }, '方言'));
    seal.appendChild(s('text', { x: 0, y: 14, 'text-anchor': 'middle' }, '之耳'));
    cart.appendChild(seal);
    if (!focus) svg.appendChild(cart);

    showNote(null);
    var legend = h('div', { class: 'atlas-legend' },
      focus ? h('a', { href: '#atlas', class: 'lg lg-back', text: '← 展开全幅舆图' }) : null,
      MAP_KEYS.map(function (k) {
        var pCnt = D.nodes.filter(function (n) { return n.map === k && !n.flow; }).length;
        var fCnt = D.nodes.filter(function (n) { return n.map === k && n.flow; }).length;
        return h('a', { href: '#' + k, class: 'lg lg-' + k, 'aria-current': focus === k ? 'page' : null }, h('i', { class: 'lg-mark' }), h('b', { text: MAP_GLYPH[k] }), D.maps[k].name + ' · ' + pCnt + ' 处' + (fCnt ? ' + ' + fCnt + ' 碰撞线' : ''));
      }),
      h('span', { class: 'lg lg-route' }, h('i'), '朱线 · 阅读的先后'),
      h('span', { class: 'lg lg-cross' }, h('i'), '墨线 · 两张卡片为什么有关'));
    var fig = h('figure', { class: 'atlas' + (compact ? ' compact' : '') + (focus ? ' is-focus-map' : '') },
      h('div', { class: 'atlas-scroll' }, h('div', { class: 'atlas-canvas' }, svg)),
      h('figcaption', { class: 'atlas-foot' }, legend, note));
    fig.setStep = function (i) {
      held = i; offAll(); leg.setAttribute('d', legOf(i));
      if (i == null) return;
      var sc = fig.querySelector('.atlas-scroll');
      if (sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: qpts[i][0] / 1600 * sc.scrollWidth - sc.clientWidth / 2, behavior: REDUCE_MOTION ? 'auto' : 'smooth' });
    };
    fig.setInk = function (k) { svg.classList.remove('ink-quest', 'ink-cross'); if (k) svg.classList.add('ink-' + k); };
    return fig;
  }

  /* ---------- 三张分图：领域是登山图，生态是江流图，认知是园林图 ----------
   * 三图同一套笔墨：墨晕渐变、毛边滤镜、题签与印章、相同的地点标记和连线规则。
   * 卡片按由浅到深的顺序排在路线上：沿山路而上、顺江流而下、循回廊入园。 */
  var SCENE = {
    domain: {
      title: '知识群山图', seal: '登高', start: '山脚 · 由此起步', end: '山顶', startAt: [760, 748],
      path: [[560, 728], [235, 676], [870, 604], [300, 510], [905, 418], [380, 322], [850, 240], [585, 118]],
      portals: { eco: [1128, 700, '顺流而下 → 生态地图'], cog: [1128, 74, '登亭远望 → 认知地图'] }
    },
    eco: {
      title: '人物江湖图', seal: '顺流', start: '源头', end: '汇入大湖', offset: 70, startAt: [80, 118], span: [0.04, 0.9],
      path: [[165, 120], [255, 215], [180, 340], [410, 390], [610, 265], [860, 300], [985, 445], [770, 560], [900, 680], [1150, 690]],
      portals: { domain: [66, 696, '溯流登山 → 领域地图'], cog: [1128, 74, '岸上有亭 → 认知地图'] },
      /* v0.4 三方势力（视图 1200×780）：上游左岸是民间与公共（声音的源头），上游右岸是商业阵营，中游左岸是开源阵营，
       * 江心与下游是三方共用的渠道。zones 是各方地盘的色块：[中心 x, 中心 y, 半径 x, 半径 y, 题字 x, 题字 y]。
       * 新增卡片不必在 pos 里登记：没有坐标的仍沿江流自动摆放。 */
      zones: { folk: [235, 185, 215, 128, 250, 76], commerce: [815, 190, 245, 128, 665, 92], open: [330, 545, 255, 132, 330, 655] },
      pos: {
        'e-speakers': [300, 140], 'e-rule-consent': [115, 235], 'e-yubao': [340, 262],
        'e-datatang': [640, 205], 'e-iflytek': [800, 125], 'e-cloud-asr': [930, 240],
        'e-aslp': [330, 470], 'e-wenet-community': [185, 580], 'e-openai': [480, 590],
        'e-hf': [760, 440], 'e-interspeech': [935, 560], 'e-arxiv': [690, 665], 'e-waytoagi': [890, 705]
      }
    },
    cog: {
      title: '观心园林图', seal: '游园', start: '入园', end: '池心', startAt: [92, 676], span: [0.035, 1],
      path: [[150, 668], [470, 700], [860, 668], [1040, 520], [985, 300], [770, 150], [470, 150], [255, 285], [335, 445], [610, 425]],
      portals: { domain: [1128, 74, '出园登山 → 领域地图'], eco: [1128, 700, '出园临水 → 生态地图'] }
    }
  };
  function splinePts(pts, per) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (var k = 0; k < per; k++) {
        var t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (j) {
          return 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
        }));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function sampleAlong(dense, n, a, b) {
    var cum = [0];
    for (var i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    var L = cum[cum.length - 1], res = [], j = 0;
    for (var k = 0; k < n; k++) {
      var s = L * (a + (b - a) * (n === 1 ? 0.5 : k / (n - 1)));
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      var f = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), p = dense[j], q = dense[j + 1];
      var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      res.push({ x: p[0] + dx * f, y: p[1] + dy * f, nx: -dy / len, ny: dx / len });
    }
    return res;
  }
  function polyD(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L'); }

  /* 关系线与关卡（舆图和江流图共用）。s 是调用方的 SVG 构造函数，pos 是地点坐标。
   * 每条关系线是一组色带，一跳一段；推断的一跳画虚线；要取得同意的一跳在中点盖“关”字印。 */
  function gateMark(s, x, y) {
    var a = s('a', { href: '#n-' + GATE_CARD, class: 'fgate', 'aria-label': '关卡：' + byId[GATE_CARD].title, transform: 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')' });
    a.appendChild(s('rect', { x: -10, y: -10, width: 20, height: 20, rx: 3 }));
    a.appendChild(s('text', { x: 0, y: 6, 'text-anchor': 'middle' }, '关'));
    a.appendChild(s('title', {}, '关卡：' + byId[GATE_CARD].title));
    return a;
  }
  function quadMid(p, q, bend) {
    var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
    var cx = (p[0] + q[0]) / 2 - dy / len * bend, cy = (p[1] + q[1]) / 2 + dx / len * bend;
    return { d: 'M' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + q[0].toFixed(1) + ',' + q[1].toFixed(1), mx: 0.25 * p[0] + 0.5 * cx + 0.25 * q[0], my: 0.25 * p[1] + 0.5 * cy + 0.25 * q[1] };
  }
  function drawFlows(s, pos) {
    var layer = s('g', { class: 'flows' }), gates = s('g', { class: 'flow-gates' }), els = [];
    FLOWS.forEach(function (f, fi) {
      var fg = s('g', { class: 'flow flow-' + fi, tabindex: '0', role: 'button', 'aria-label': f.title });
      var members = {};
      f.flow.forEach(function (b, bi) {
        var pts = b.steps.map(function (st) { return pos[st.n]; });
        if (pts.some(function (p) { return !p; })) return;
        b.steps.forEach(function (st) { members[st.n] = 1; });
        for (var i = 1; i < pts.length; i++) {
          var st = b.steps[i], len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          var m = quadMid(pts[i - 1], pts[i], Math.min(55, len * 0.2) * (bi % 2 ? -1 : 1));
          fg.appendChild(s('path', { d: m.d, class: 'flow-band' + (st.inferred ? ' inferred' : '') }));
          fg.appendChild(s('path', { d: m.d, class: 'flow-current' + (st.inferred ? ' inferred' : '') }));
          if (i === 1) fg.appendChild(s('text', { x: m.mx.toFixed(1), y: (m.my - 14).toFixed(1), 'text-anchor': 'middle', class: 'flow-label' }, b.name.split('：')[0]));
          if (st.gate) gates.appendChild(gateMark(s, m.mx, m.my));
        }
      });
      fg.dataset.id = f.id;
      fg.dataset.members = Object.keys(members).join(' ');
      fg.appendChild(s('title', {}, f.title));
      layer.appendChild(fg); els.push(fg);
    });
    return { layer: layer, gates: gates, els: els };
  }
  /* 地点与关系线的联动：悬停地点时，流经它的关系线变亮；悬停关系线时，沿线势力变亮。 */
  function wireFlows(svg, flows, nodeEls, showNote) {
    flows.els.forEach(function (fg) {
      var f = byId[fg.dataset.id], members = fg.dataset.members.split(' ');
      function on() {
        svg.classList.add('focusing'); fg.classList.add('on');
        members.forEach(function (m) { if (nodeEls[m]) nodeEls[m].classList.add('near'); });
        showNote(f);
      }
      function off() { svg.classList.remove('focusing'); svg.querySelectorAll('.on, .near').forEach(function (x) { x.classList.remove('on'); x.classList.remove('near'); }); }
      fg.addEventListener('mouseenter', on); fg.addEventListener('focus', on);
      fg.addEventListener('mouseleave', off); fg.addEventListener('blur', off);
      fg.addEventListener('click', function () { openerEl = fg; go('n-' + f.id); });
      fg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openerEl = fg; go('n-' + f.id); } });
    });
  }
  function lightFlows(flows, id) {
    flows.els.forEach(function (fg) { fg.classList.toggle('on', fg.dataset.members.split(' ').indexOf(id) >= 0); });
  }

  function renderScene(key) {
    var NS = 'http://www.w3.org/2000/svg', cfg = SCENE[key], m = D.maps[key], uid = 'sc-' + key;
    function s(tag, attrs, text) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) el.setAttribute(k, attrs[k]); });
      if (text != null) el.textContent = text;
      return el;
    }
    var r = seeded(key === 'domain' ? 11 : key === 'eco' ? 23 : 37);
    var svg = s('svg', { viewBox: '0 0 1200 780', class: 'atlas-svg scene-svg scene-' + key, role: 'group', 'aria-label': cfg.title + '：' + m.name + '的 ' + D.nodes.filter(function (n) { return n.map === key; }).length + ' 张卡片，按由浅到深排在路线上。' });
    var defs = s('defs');
    var f = s('filter', { id: uid + '-ink', x: '-5%', y: '-5%', width: '110%', height: '110%' });
    f.appendChild(s('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.035', numOctaves: '2', seed: '5', result: 'n' }));
    f.appendChild(s('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '7', xChannelSelector: 'R', yChannelSelector: 'G' }));
    defs.appendChild(f);
    var bl = s('filter', { id: uid + '-blur', x: '-30%', y: '-80%', width: '160%', height: '260%' });
    bl.appendChild(s('feGaussianBlur', { stdDeviation: '14' }));
    defs.appendChild(bl);
    [['wash', 0, 1], ['washh', 1, 0]].forEach(function (gd) {
      var g = s('linearGradient', { id: uid + '-' + gd[0], x1: 0, y1: 0, x2: gd[1], y2: gd[2], class: 'sc-wash' });
      g.appendChild(s('stop', { offset: '0' })); g.appendChild(s('stop', { offset: '1' }));
      defs.appendChild(g);
    });
    var mist = s('linearGradient', { id: uid + '-mist', x1: 0, y1: 0, x2: 1, y2: 0, class: 'sc-mist' });
    [0, .3, .7, 1].forEach(function (o) { mist.appendChild(s('stop', { offset: String(o) })); });
    defs.appendChild(mist);
    svg.appendChild(defs);
    var WASH = 'url(#' + uid + '-wash)';
    var terrain = s('g', { class: 'sc-terrain', filter: 'url(#' + uid + '-ink)' });
    var deco = s('g', { class: 'sc-deco' });
    svg.appendChild(terrain);

    function hatch(x1, y1, x2, y2, nn, len) {
      for (var i = 0; i < nn; i++) {
        var t = r(), x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, l = len * (0.5 + r());
        terrain.appendChild(s('path', { d: 'M' + x + ',' + y + ' q' + (-l * 0.3) + ',' + (l * 0.5) + ' ' + (-l * 0.15) + ',' + l, class: 'sc-cun' }));
      }
    }
    function pine(x, y, sc) {
      var g = s('g', { class: 'sc-pine', transform: 'translate(' + x + ',' + y + ') scale(' + sc + ')' });
      g.appendChild(s('path', { d: 'M0,0 Q-4,-18 3,-30 Q8,-40 2,-50', class: 'trunk' }));
      [[-12, -22, 16, 5], [10, -32, 15, 5], [-6, -42, 14, 4.5], [6, -50, 10, 4]].forEach(function (c) {
        g.appendChild(s('ellipse', { cx: c[0], cy: c[1], rx: c[2], ry: c[3], class: 'canopy' }));
      });
      deco.appendChild(g);
    }
    function mistBand(y, h) {
      [[260, 0.9], [640, 1.2], [1000, 0.8]].forEach(function (c) {
        deco.appendChild(s('ellipse', { cx: c[0] + (r() - 0.5) * 120, cy: y + h / 2, rx: 260 * c[1], ry: h / 2, class: 'sc-mistband', filter: 'url(#' + uid + '-blur)' }));
      });
    }

    if (key === 'domain') {
      [[150, 330, 360, 170], [1000, 300, 420, 190], [420, 250, 300, 120]].forEach(function (mm) { terrain.appendChild(s('path', { d: ridgePath(mm[0], mm[1], mm[2], mm[3], r), class: 'sc-far', fill: WASH })); });
      terrain.appendChild(s('path', { d: 'M20,780 L20,650 Q170,560 260,500 Q380,330 470,220 Q545,95 600,80 Q655,70 720,170 Q820,330 960,430 Q1090,520 1180,610 L1180,780 Z', class: 'sc-main', fill: WASH }));
      terrain.appendChild(s('path', { d: 'M600,80 Q560,250 470,400 Q400,520 300,640 M600,80 Q660,260 760,400 Q850,520 990,620 M600,80 Q610,300 590,520', class: 'sc-ridge' }));
      hatch(470, 230, 300, 620, 26, 26); hatch(720, 180, 980, 600, 26, 26); hatch(600, 150, 590, 500, 12, 22);
      terrain.appendChild(s('path', { d: ridgePath(150, 780, 420, 150, r), class: 'sc-near', fill: WASH }));
      terrain.appendChild(s('path', { d: ridgePath(1080, 780, 420, 170, r), class: 'sc-near', fill: WASH }));
      // 飞瀑
      deco.appendChild(s('path', { d: 'M1010,330 q-6,60 4,120 q8,50 -2,100', class: 'sc-fall' }));
      mistBand(455, 46); mistBand(265, 40);
      [[150, 610, 1.1], [1060, 560, 1], [470, 190, .8], [760, 200, .8], [110, 470, .9], [1130, 400, .9], [690, 650, 1]].forEach(function (p) { pine(p[0], p[1], p[2]); });
      var flock = s('g', { class: 'fly' });
      [[880, 110], [915, 128], [950, 104]].forEach(function (b) { flock.appendChild(s('path', { d: 'M' + b[0] + ',' + b[1] + ' q8,-7 16,0 q8,-7 16,0', class: 'sc-bird' })); });
      deco.appendChild(flock);
    } else if (key === 'eco') {
      [[160, 120, 360, 120], [1040, 150, 380, 110]].forEach(function (mm) { terrain.appendChild(s('path', { d: ridgePath(mm[0], mm[1], mm[2], mm[3], r), class: 'sc-far', fill: WASH })); });
      terrain.appendChild(s('path', { d: 'M960,780 Q1000,640 1160,610 L1200,600 L1200,780 Z', class: 'sc-lake' }));
      terrain.appendChild(s('ellipse', { cx: 1110, cy: 700, rx: 210, ry: 92, class: 'sc-lake' }));
      [[520, 520, 70, 26], [300, 600, 50, 18], [700, 120, 60, 20]].forEach(function (i) { terrain.appendChild(s('ellipse', { cx: i[0], cy: i[1], rx: i[2], ry: i[3], class: 'sc-isle', fill: WASH })); });
    } else {
      // 园墙（带瓦脊）
      terrain.appendChild(s('rect', { x: 40, y: 40, width: 1120, height: 700, rx: 6, class: 'sc-wall' }));
      terrain.appendChild(s('rect', { x: 52, y: 52, width: 1096, height: 676, rx: 4, class: 'sc-wall2' }));
      terrain.appendChild(s('ellipse', { cx: 640, cy: 425, rx: 255, ry: 150, class: 'sc-pond' }));
      terrain.appendChild(s('ellipse', { cx: 610, cy: 425, rx: 70, ry: 36, class: 'sc-isle', fill: WASH }));
      for (var lf = 0; lf < 16; lf++) {
        var a = r() * Math.PI * 2, rr = 0.45 + r() * 0.45, lx = 640 + Math.cos(a) * 255 * rr, ly = 425 + Math.sin(a) * 150 * rr;
        if (Math.abs(lx - 610) < 90 && Math.abs(ly - 425) < 50) continue;
        deco.appendChild(s('circle', { cx: lx.toFixed(0), cy: ly.toFixed(0), r: (7 + r() * 8).toFixed(1), class: 'sc-lotus' }));
      }
      [[430, 300, 34], [1070, 420, 52], [300, 560, 36], [900, 560, 40]].forEach(function (k) {
        deco.appendChild(s('path', { d: 'M' + (k[0] - k[2]) + ',' + k[1] + ' q' + (k[2] * 0.2) + ',' + (-k[2] * 1.6) + ' ' + k[2] + ',' + (-k[2] * 1.3) + ' q' + (k[2] * 0.7) + ',' + (-k[2] * 0.2) + ' ' + k[2] * 0.9 + ',' + (k[2] * 1.2) + ' z', class: 'sc-rock' }));
        deco.appendChild(s('circle', { cx: k[0] + 4, cy: k[1] - k[2] * 0.7, r: k[2] * 0.15, class: 'sc-rockhole' }));
      });
      // 月洞门
      deco.appendChild(s('circle', { cx: 92, cy: 668, r: 40, class: 'sc-moongate' }));
      // 垂柳
      [[1000, 120], [200, 420]].forEach(function (w) {
        var g = s('g', { class: 'sc-willow', transform: 'translate(' + w[0] + ',' + w[1] + ')' });
        g.appendChild(s('path', { d: 'M0,60 Q4,20 -2,-20', class: 'trunk' }));
        var sw = s('g', { class: 'sway' });
        for (var k = -4; k <= 4; k++) sw.appendChild(s('path', { d: 'M' + (k * 2) + ',-18 q' + (k * 7) + ',20 ' + (k * 9) + ',' + (54 + Math.abs(k) * 2) }));
        g.appendChild(sw);
        deco.appendChild(g);
      });
    }

    // 势力地盘：每方一块墨晕色块，题写势力名
    if (cfg.zones) {
      var zg = s('g', { class: 'sc-zones' });
      Object.keys(cfg.zones).forEach(function (cid) {
        var z = cfg.zones[cid], c = m.categories.find(function (x) { return x.id === cid; });
        if (!c) return;
        zg.appendChild(s('ellipse', { cx: z[0], cy: z[1], rx: z[2], ry: z[3], class: 'sc-zone zone-' + cid, filter: 'url(#' + uid + '-ink)' }));
        zg.appendChild(s('text', { x: z[4], y: z[5], 'text-anchor': 'middle', class: 'sc-zone-name zone-' + cid }, c.name));
      });
      svg.appendChild(zg);
    }

    // 路线：山路 / 江流 / 回廊
    var dense = splinePts(cfg.path, 40), pd = polyD(dense);
    if (key === 'eco') {
      svg.appendChild(s('path', { d: pd, class: 'sc-river' }));
      svg.appendChild(s('path', { d: pd, class: 'sc-river2' }));
      svg.appendChild(s('path', { d: pd, class: 'sc-route', pathLength: '1' }));
      for (var w = 0; w < 30; w++) deco.appendChild(s('path', { d: 'M' + (80 + r() * 1080).toFixed(0) + ',' + (80 + r() * 680).toFixed(0) + ' q9,-6 18,0 t18,0', class: 'sc-ripple' }));
      [[300, 300, -10], [700, 300, 8], [1060, 650, -4]].forEach(function (b) {
        var bw = s('g', { class: 'drift' });
        bw.appendChild(s('path', { d: 'M-24,0 Q0,12 24,0 L18,-4 L-18,-4 Z M-6,-4 L-6,-22 M-6,-22 L10,-8', class: 'sc-boat', transform: 'translate(' + b[0] + ',' + b[1] + ') rotate(' + b[2] + ')' }));
        deco.appendChild(bw);
      });
      // 拱桥
      deco.appendChild(s('path', { d: 'M560,330 Q610,280 660,330', class: 'sc-bridge' }));
      [[90, 400], [130, 420], [1150, 560], [470, 620]].forEach(function (rd) { deco.appendChild(s('path', { d: 'M' + rd[0] + ',' + rd[1] + ' l-4,-30 M' + (rd[0] + 6) + ',' + rd[1] + ' l3,-34 M' + (rd[0] + 12) + ',' + rd[1] + ' l-2,-26', class: 'sc-reed' })); });
    } else if (key === 'cog') {
      svg.appendChild(s('path', { d: pd, class: 'sc-corridor' }));
      svg.appendChild(s('path', { d: pd, class: 'sc-corridor2' }));
      svg.appendChild(s('path', { d: pd, class: 'sc-route', pathLength: '1' }));
    } else {
      svg.appendChild(s('path', { d: pd, class: 'sc-trail' }));
      svg.appendChild(s('path', { d: pd, class: 'sc-route', pathLength: '1' }));
    }
    svg.appendChild(deco);

    var nodes = D.nodes.filter(function (n) { return n.map === key && !n.flow; });
    if (m.layout === 'byCategory') {
      var order = m.categories.map(function (c) { return c.id; });
      nodes = nodes.map(function (n, i) { return [n, i]; }).sort(function (a, b) { return (order.indexOf(a[0].cat) - order.indexOf(b[0].cat)) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    }
    var span = cfg.span || [0.035, 0.965];
    var spots = sampleAlong(dense, nodes.length, span[0], span[1]);
    var pos = {}, catIdx = {};
    m.categories.forEach(function (c, i) { catIdx[c.id] = i; });
    nodes.forEach(function (n, i) {
      if (cfg.pos && cfg.pos[n.id]) { pos[n.id] = cfg.pos[n.id].slice(); return; }
      var sp = spots[i], off = cfg.offset ? cfg.offset * (i % 2 ? 1 : -1) : 0;
      pos[n.id] = [sp.x + sp.nx * off, sp.y + sp.ny * off];
    });
    // 起止题字
    var st = spots[0], en = spots[spots.length - 1];
    svg.appendChild(s('text', { x: cfg.startAt[0], y: cfg.startAt[1], class: 'sc-endlabel', 'text-anchor': 'middle' }, cfg.start));
    svg.appendChild(s('text', { x: en.x, y: en.y - 38, class: 'sc-endlabel', 'text-anchor': 'middle' }, cfg.end));

    // 图内墨线与出图连线
    var edges = s('g', { class: 'sc-edges' }), edgeEls = [], seen = {}, edgeGates = [];
    var portals = s('g', { class: 'sc-portals' });
    Object.keys(cfg.portals).forEach(function (k) {
      var pp = cfg.portals[k];
      var a = s('a', { href: '#' + k, class: 'sc-portal portal-' + k, 'aria-label': pp[2] });
      a.appendChild(s('circle', { cx: pp[0], cy: pp[1], r: 30, class: 'ring' }));
      a.appendChild(s('circle', { cx: pp[0], cy: pp[1], r: 30 }));
      a.appendChild(s('text', { x: pp[0], y: pp[1] + 11, 'text-anchor': 'middle', class: 'sc-portal-glyph' }, MAP_GLYPH[k]));
      a.appendChild(s('text', { x: pp[0] + (pp[0] > 600 ? -40 : 40), y: pp[1] + 6, 'text-anchor': pp[0] > 600 ? 'end' : 'start', class: 'sc-portal-text' }, pp[2]));
      portals.appendChild(a);
    });
    nodes.forEach(function (n) {
      (n.links || []).forEach(function (l) {
        var t = byId[l.to]; if (!t) return;
        var p = pos[n.id], q, cross = t.map !== key;
        if (cross) { var pp = cfg.portals[t.map]; if (!pp) return; q = [pp[0], pp[1]]; }
        else { var kk = [n.id, l.to].sort().join('|'); if (seen[kk] || FLOW_PAIR[kk]) return; seen[kk] = 1; q = pos[l.to]; }
        if (!q) return; // 指向关系线的关联：由关系线自己画出
        var len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, m = quadMid(p, q, Math.min(70, len * 0.16));
        var clash = !cross && cfg.zones && cfg.zones[n.cat] && cfg.zones[t.cat] && n.cat !== t.cat;
        var e = s('path', { d: m.d, class: 'sc-edge' + (cross ? ' cross' : '') + (l.inferred ? ' inferred' : '') + (clash ? ' clash' : '') });
        e.dataset.a = n.id; e.dataset.b = cross ? '' : l.to;
        edges.appendChild(e); edgeEls.push(e);
        if (clash) edges.appendChild(s('text', { x: m.mx.toFixed(1), y: (m.my - 6).toFixed(1), 'text-anchor': 'middle', class: 'sc-clash-label' }, l.rel));
        if (l.gate && !cross) edgeGates.push([m.mx, m.my]);
      });
    });
    svg.appendChild(edges);
    var flows = drawFlows(s, pos);
    edgeGates.forEach(function (gp) { flows.gates.appendChild(gateMark(s, gp[0], gp[1])); });
    svg.appendChild(flows.layer);
    svg.appendChild(portals);

    var note = h('div', { class: 'atlas-note', 'aria-live': 'polite' });
    function showNote(n) {
      clear(note);
      if (!n) { note.appendChild(h('p', { class: 'muted', text: (m.layout === 'byCategory' ? '色块是各方势力的地盘，图签上的数字是势力编号；朱色线跨过地盘边界，线上写着碰撞方式。' : '卡片按由浅到深排在路线上。') + '把鼠标移到地点上看简介，点击打开详情；虚线通向另外两张地图。' + (FLOWS.some(function (f) { return f.map === key; }) ? '彩色的水流是' + catName(FLOWS[0]) + '，点开看它经过哪些势力；朱色“关”字印表示这一段要取得说话人同意。' : '') })); return; }
      note.appendChild(h('div', { class: 'note-top' }, h('span', { class: 'chip map-' + n.map, text: CN_NUM[catIdx[n.cat]] + ' · ' + catName(n) }), (n.plain ? null : h('span', { class: 'seal-sm s-' + n.verify, text: SEAL[n.verify] }))));
      note.appendChild(h('b', { text: n.title }));
      note.appendChild(h('p', { text: n.oneLine }));
    }
    var questIdx = {};
    D.quest.steps.forEach(function (stp, i) { questIdx[stp.node] = i; });
    var placesG = s('g', { class: 'sc-places' }), nodeEls = {};
    nodes.forEach(function (n, i) {
      var p = pos[n.id];
      var g = s('g', { class: 'place p-' + key + ' cat-' + n.cat, tabindex: '0', role: 'button', 'aria-label': (i + 1) + '. ' + n.title, transform: 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')' });
      g.dataset.id = n.id;
      var pin = s('g', { class: 'pin' });
      pin.style.animationDelay = (0.5 + i * 0.07) + 's';
      if (key === 'cog') pin.appendChild(s('path', { d: 'M-17,-4 Q0,-19 17,-4 L12,-4 L12,10 L8,10 L8,-1 L-8,-1 L-8,10 L-12,10 L-12,-4 Z', class: 'mark' }));
      else if (key === 'eco') pin.appendChild(s('rect', { x: -9, y: -9, width: 18, height: 18, rx: 3, transform: 'rotate(45)', class: 'mark' }));
      else pin.appendChild(s('path', { d: 'M0,-14 L13,9 L-13,9 Z', class: 'mark' }));
      pin.appendChild(s('circle', { r: 24, class: 'hit' }));
      var cs = s('g', { class: 'catseal', transform: 'translate(-22,-22)' });
      cs.appendChild(s('rect', { x: -9, y: -9, width: 18, height: 18, rx: 2 }));
      cs.appendChild(s('text', { x: 0, y: 5, 'text-anchor': 'middle' }, CN_NUM[catIdx[n.cat]]));
      pin.appendChild(cs);
      if (questIdx[n.id] != null) {
        var qs = s('g', { class: 'qseal', transform: 'translate(20,-24)' });
        qs.appendChild(s('rect', { x: -11, y: -11, width: 22, height: 22, rx: 3 }));
        qs.appendChild(s('text', { x: 0, y: 6, 'text-anchor': 'middle' }, CN_NUM[questIdx[n.id]]));
        pin.appendChild(qs);
      }
      pin.appendChild(s('text', { x: 0, y: 32, class: 'lbl', 'text-anchor': 'middle' }, shortName(n)));
      pin.appendChild(s('title', {}, n.title));
      g.appendChild(pin);
      function on() {
        svg.classList.add('focusing'); g.classList.add('on');
        edgeEls.forEach(function (e) {
          var hit = e.dataset.a === n.id || e.dataset.b === n.id;
          e.classList.toggle('on', hit);
          if (hit) { var o = e.dataset.a === n.id ? e.dataset.b : e.dataset.a; if (nodeEls[o]) nodeEls[o].classList.add('near'); }
        });
        lightFlows(flows, n.id);
        showNote(n);
      }
      function off() { svg.classList.remove('focusing'); svg.querySelectorAll('.on, .near').forEach(function (x) { x.classList.remove('on'); x.classList.remove('near'); }); }
      g.addEventListener('mouseenter', on); g.addEventListener('focus', on);
      g.addEventListener('mouseleave', off); g.addEventListener('blur', off);
      g.addEventListener('click', function () { openerEl = g; go('n-' + n.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openerEl = g; go('n-' + n.id); } });
      nodeEls[n.id] = g; placesG.appendChild(g);
    });
    svg.appendChild(placesG);
    svg.appendChild(flows.gates);
    wireFlows(svg, flows, nodeEls, showNote);

    // 题签与印
    var cart = s('g', { class: 'cartouche', transform: key === 'domain' ? 'translate(70,40)' : key === 'eco' ? 'translate(1130,170)' : 'translate(100,90)' });
    cart.appendChild(s('rect', { x: -24, y: 0, width: 48, height: 200, class: 'cart-bg' }));
    cart.appendChild(s('text', { x: 0, y: 16, class: 'vtext cart-title' }, cfg.title));
    var sl = s('g', { transform: 'translate(0,228)', class: 'cart-seal' });
    sl.appendChild(s('rect', { x: -19, y: -19, width: 38, height: 38, rx: 4 }));
    sl.appendChild(s('text', { x: 0, y: -1, 'text-anchor': 'middle' }, cfg.seal.charAt(0)));
    sl.appendChild(s('text', { x: 0, y: 15, 'text-anchor': 'middle' }, cfg.seal.charAt(1)));
    cart.appendChild(sl);
    svg.appendChild(cart);

    showNote(null);
    var legend = h('div', { class: 'atlas-legend scene-legend' },
      m.categories.filter(function (c) { return nodes.some(function (n) { return n.cat === c.id; }); }).map(function (c) {
        return h('span', { class: 'lg' }, h('i', { class: 'lg-num', text: CN_NUM[catIdx[c.id]] }), c.name);
      }),
      h('span', { class: 'lg lg-cross' }, h('i'), '虚线 · 通往另外两图'),
      h('a', { href: '#atlas', class: 'lg lg-back', text: '三图合一的总舆图 →' }));
    return h('figure', { class: 'atlas scene scene-fig-' + key },
      h('div', { class: 'atlas-scroll' }, h('div', { class: 'atlas-canvas' }, svg)),
      h('figcaption', { class: 'atlas-foot' }, legend, note));
  }

  /* 两张卡片之间的墨线（两边都可能写了理由，一起列出） */
  function linksBetween(a, b) {
    var out = [];
    [[a, b], [b, a]].forEach(function (p) {
      (byId[p[0]].links || []).forEach(function (l) { if (l.to === p[1]) out.push({ a: p[0], b: p[1], l: l }); });
    });
    return out;
  }
  function inkRow(x) {
    function name(id) { return h('button', { type: 'button', class: 'ink-n m-' + byId[id].map, onclick: function (e) { openerEl = e.currentTarget; go('n-' + id); } }, h('i', { 'aria-hidden': 'true', text: MAP_GLYPH[byId[id].map] }), shortName(byId[id])); }
    return h('div', { class: 'ink-row' }, h('div', { class: 'ink-top' }, name(x.a), h('span', { class: 'ink-rel' + (x.l.inferred ? ' inferred' : ''), text: x.l.rel }), name(x.b)), h('p', { text: x.l.why }));
  }
  var STEP_OF = {}, STEP_PAIR = {};
  D.quest.steps.forEach(function (st, i) {
    STEP_OF[st.node] = i;
    if (i) STEP_PAIR[[D.quest.steps[i - 1].node, st.node].sort().join('|')] = i - 1;
  });
  /* 主线第 i 站：为什么走到下一站，以及这一站在三张图里各牵着谁 */
  function stationCard(i) {
    var st = D.quest.steps[i], n = byId[st.node];
    var near = {};
    D.nodes.forEach(function (m) { (m.links || []).forEach(function (l) {
      if (m.id === n.id) near[l.to] = near[l.to] || l;
      if (l.to === n.id) near[m.id] = l;
    }); });
    var ROLE = { domain: '要用到的知识', eco: '谁在提供', cog: '怎样判断' };
    return h('section', { class: 'station m-' + n.map, },
      h('div', { class: 'st-main' },
        h('span', { class: 'q-seal', text: CN_NUM[i] }),
        h('div', null, h('small', { text: MAP_GLYPH[n.map] + ' · ' + st.say }), h('h3', { text: n.title }), h('p', { text: n.oneLine }),
          h('button', { type: 'button', class: 'btn', text: '读这张卡片', onclick: function (e) { openerEl = e.currentTarget; go('n-' + n.id); } }))),
      h('div', { class: 'st-ink' }, MAP_KEYS.map(function (k) {
        var ids = Object.keys(near).filter(function (id) { return byId[id].map === k; });
        return h('div', { class: 'm-' + k }, h('h4', null, h('i', { class: 'brush', text: MAP_GLYPH[k] }), ROLE[k]),
          ids.length ? h('ul', null, ids.map(function (id) { return h('li', null, h('a', { href: '#n-' + id, text: shortName(byId[id]) }), h('span', { text: near[id].why })); })) : h('p', { class: 'muted', text: '这一站没有牵到这张图' }));
      })));
  }

  function legCard(i) {
    if (i == null) return [h('h4', { text: '还没出发' }), h('p', { text: '点任意一站，舆图上会亮起它和它牵着的墨线。' })];
    var nx = D.quest.steps[i + 1];
    return nx ? [h('h4', { text: '为什么接着走下一站' }), inkRow(linksBetween(D.quest.steps[i].node, nx.node)[0])]
      : [h('h4', { text: '走到头了' }), h('p', null, '现有的公开数据还回答不了杭州话的问题。接下来可以', h('a', { href: '#listen', text: '自己说一句试试' }), '，或者看看', h('a', { href: '#unknowns', text: '还有哪些没弄清' }), '。')];
  }

  function renderAtlasPage(step) {
    var fig = renderAtlas(false), cur = step == null ? null : step, ink = '';
    var box = h('div', { class: 'station-box' }), why = h('div', { class: 'leg', 'aria-live': 'polite' });
    var stops = h('ol', { class: 'stops', 'aria-label': '主线八站' }, D.quest.steps.map(function (st, i) {
      return h('li', null, h('button', { type: 'button', class: 'm-' + byId[st.node].map, onclick: function () { walk(cur === i ? null : i); } }, h('b', { text: CN_NUM[i] }), h('span', { text: st.say })));
    }));
    var prev = h('button', { type: 'button', class: 'btn', text: '← 上一站', onclick: function () { walk(cur - 1); } });
    var next = h('button', { type: 'button', class: 'btn btn-seal', onclick: function () { walk(cur == null ? 0 : cur + 1); } });
    var inks = h('div', { class: 'seg small', role: 'group', 'aria-label': '看哪些墨线' }, [['', '全部墨线'], ['quest', '主线上的'], ['cross', '连着两张图的']].map(function (k) {
      return h('button', { type: 'button', 'aria-pressed': String(k[0] === ''), text: k[1], onclick: function (e) {
        ink = k[0]; fig.setInk(ink); inks.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
      } });
    }));
    function slide() { if (cur != null && stops.scrollWidth > stops.clientWidth) stops.scrollTo({ left: stops.children[cur].offsetLeft - stops.clientWidth / 2 + 42, behavior: REDUCE_MOTION ? 'auto' : 'smooth' }); }
    function walk(i, first) {
      cur = i; fig.setStep(i);
      stops.querySelectorAll('button').forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('past', i != null && j < i); });
      clear(box); if (i != null) box.appendChild(stationCard(i));
      clear(why); legCard(i).forEach(function (x) { why.appendChild(x); });
      slide();
      prev.disabled = !i; next.textContent = i == null ? '从第一站走起 →' : '下一站 →'; next.disabled = i === D.quest.steps.length - 1;
      if (!first) history.replaceState(null, '', i == null ? '#atlas' : '#atlas-' + (i + 1));
    }
    walk(cur, true);
    if (step != null) setTimeout(function () { slide(); fig.setStep(cur); var el = document.querySelector('.lines'); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 84); }, 0);
    return h('div', { class: 'wrap' },
      pageHead('舆图', '三张地图 · 合为一幅', (D.nodes.length - FLOWS.length) + ' 处地点，' + FLOWS.length + ' 条碰撞线',
        '山是知识，水是推动这件事的人和机构，亭是我们的判断。三张图靠两种线连在一起。'),
      h('section', { class: 'sheet lines' },
        h('dl', null,
          h('div', { class: 'l-route' }, h('dt', null, h('i', { 'aria-hidden': 'true' }), '朱线：先后'), h('dd', { text: '听懂一段杭州话，要依次想清楚八件事。这是阅读的顺序。' })),
          h('div', { class: 'l-ink' }, h('dt', null, h('i', { 'aria-hidden': 'true' }), '墨线：理由'), h('dd', { text: '一张卡片为什么和另一张有关。每条墨线上都写着一句话。' })),
          h('div', { class: 'l-both' }, h('dt', { text: '两种线怎样配合' }), h('dd', { text: '朱线每走一步，底下都有一条墨线说明为什么接着走这一步。站点旁边的其他墨线，连到这一步用到的知识、提供它的人和我们的判断。' }))),
        stops, why, h('div', { class: 'row walk' }, prev, next, h('span', { class: 'grow' }), inks)),
      fig, box);
  }

  function pageHead(classical, modern, eyebrow, lede) {
    return h('header', { class: 'section page-head' },
      h('span', { class: 'eyebrow', text: eyebrow }),
      h('h1', null, h('span', { class: 'brush', text: classical }), h('small', { text: modern })),
      lede ? h('p', { class: 'lede', text: lede }) : null);
  }

  /* 标题逐字“落笔”：每个字一个 span，延迟依次递增（读屏读整句 aria-label） */
  function brushChars(str, start) {
    return str.split('').map(function (c, i) { var sp = h('span', { class: 'ch', 'aria-hidden': 'true', text: c }); sp.style.setProperty('--i', start + i); return sp; });
  }

  function renderHome() {
    var counts = {};
    MAP_KEYS.forEach(function (k) { counts[k] = D.nodes.filter(function (n) { return n.map === k; }).length; });
    var pendingFb = fb.items.filter(function (x) { return x.status === '待处理'; }).length;
    var canvas = h('canvas', { class: 'wave', 'aria-hidden': 'true' });
    setTimeout(function () { voiceprint(canvas); }, 0);
    var first = D.quest.steps[0].node;

    var scroll = h('figure', { class: 'scroll', 'aria-label': '画卷：西湖全景' },
      h('div', { class: 'scroll-paper' }, h('img', { src: 'assets/img/xihu-panorama.jpg', alt: '清乾隆年间苏州版画《西湖全景》，描绘杭州西湖十景', class: 'scroll-img' })),
      h('figcaption', { text: '清·苏州版《西湖全景》（十八世纪），克利夫兰艺术博物馆藏，CC0' }));

    // 标题下方的三道“门”：山、水、亭，直通三张地图
    var gates = h('nav', { class: 'gates', 'aria-label': '进入三张地图' }, MAP_KEYS.map(function (k) {
      return h('a', { class: 'gate gate-' + k, href: '#' + k, dataset: { g: MAP_GLYPH[k] } },
        h('img', { class: 'gate-img', src: IMG[k].src, alt: '' }),
        h('span', { class: 'gate-glyph', text: MAP_GLYPH[k] }),
        h('span', { class: 'gate-text' }, h('b', { text: D.maps[k].name }), h('small', { text: MAP_POETIC[k] })),
        h('span', { class: 'gate-q', text: D.maps[k].help }),
        h('span', { class: 'gate-more' }, counts[k] + ' 张卡片', h('span', { class: 'gate-arr', 'aria-hidden': 'true', text: ' →' })));
    }));
    var hero = h('section', { class: 'hero' },
      h('div', { class: 'hero-title' },
        h('h1', { class: 'vtitle', 'aria-label': '机器能听懂杭州话吗' }, brushChars('机器能听懂', 0), h('em', null, brushChars('杭州话', 5)), brushChars('吗', 8)),
        h('span', { class: 'seal big', 'aria-hidden': 'true' }, h('i', { text: '声' }), h('i', { text: '景' }))),
      h('div', { class: 'hero-body' },
        h('span', { class: 'eyebrow', text: '三张活地图 · ' + D.meta.topic }),
        h('p', { class: 'hero-lede' }, '一般认为，南宋迁都临安（今杭州）后，北方移民的语音与本地吴语交融，塑造了今天的杭州话', h('a', { class: 'seal-sm s-checked', href: '#n-d-task-hz', title: '已查来源：维基百科“杭州话”条目、徐越（2005）。第一轮核实已完成，待组员复核。', text: '有据' }), '。八百多年后，我们想知道：一台机器能不能听懂它？'),
        h('p', { class: 'lede', text: '本站从一个具体任务出发：把一段杭州话录音变成文字。要用到哪些知识，谁在做这件事，我们怎样判断，分别画成山、水、亭三张地图。' }),
        h('div', { class: 'ink-wave' }, canvas, h('span', { class: 'wave-cap', text: '声纹如远山' })),
        h('div', { class: 'hero-actions' },
          h('button', { type: 'button', class: 'btn btn-seal btn-lg', onclick: function () { go('n-' + first); } }, '沿主线游览', h('span', { class: 'arr', text: '→' })),
          h('a', { class: 'btn btn-lg', href: '#listen', text: '说一句杭州话试试' }),
          h('a', { class: 'btn btn-lg btn-text', href: '#compare', text: '看模型对照' })),
        h('div', { class: 'gates-wrap' }, h('span', { class: 'gates-title' }, h('span', { class: 'brush', text: '三图' }), '从这里进入三张地图'), gates)));

    var stele = h('a', { class: 'stele', href: '#compare' },
      h('span', { class: 'stele-title', text: '一组数字' }),
      h('div', { class: 'stele-nums' },
        h('div', null, h('b', { text: '78.24' }), h('small', { text: '原版 Whisper-medium' })),
        h('span', { class: 'stele-arrow', text: '→' }),
        h('div', null, h('b', { text: '14.33' }), h('small', { text: '加吴语数据微调后' }))),
      h('div', { class: 'stele-nums' },
        h('div', null, h('b', { text: '98.8' }), h('small', { text: '原版，听湖州话新闻' })),
        h('span', { class: 'stele-arrow', text: '→' }),
        h('div', null, h('b', { text: '22.6' }), h('small', { text: '学过吴语和湖州话以后' }))),
      h('p', { text: '两组都是字错误率（%），越低越好。模型没有换，加了方言数据就好很多。测的是上海话、苏州话和湖州话，还没有杭州话。' }),
      h('span', { class: 'stele-link', text: '看对照面板 →' }));

    var q = h('section', { class: 'quest', 'aria-labelledby': 'questTitle' },
      h('div', { class: 'section-head' },
        h('h2', { id: 'questTitle' }, h('span', { class: 'brush', text: '驿程' }), h('small', { text: D.quest.title })),
        h('a', { class: 'btn', href: '#atlas-1', text: '在舆图上走一遍 →' })),
      h('ol', null, D.quest.steps.map(function (st, i) {
        var n = byId[st.node];
        return h('li', { class: n.map },
          h('button', { type: 'button', onclick: function () { go('n-' + n.id); } },
            h('span', { class: 'q-seal', text: CN_NUM[i] }),
            h('span', { class: 'q-say', text: MAP_GLYPH[n.map] + ' · ' + st.say }),
            h('span', { class: 'q-title', text: n.title })));
      })));

    var fanli = h('section', { class: 'fanli' },
      h('h2', null, h('span', { class: 'brush', text: '凡例' }), h('small', { text: '阅读说明' })),
      h('ol', null,
        h('li', null, h('b', { text: '三图' }), '山为领域（知识、方法、工具），水为生态（谁在推动、资源怎样流动），亭为认知（我们怎样分析与判断）。'),
        h('li', null, h('b', { text: '三印' }), '每张卡片钤一方印：', h('span', { class: 'seal-sm s-checked', text: '有据' }), '已查来源；', h('span', { class: 'seal-sm s-pending', text: '待考' }), '尚待核实；', h('span', { class: 'seal-sm s-inferred', text: '推断' }), '本组推断。事实、别人的观点与我们的推测分开写。'),
        h('li', null, h('b', { text: '释名' }), '卡片由浅入深排列，遇到不懂的术语，到', h('a', { href: '#glossary', text: '“释名 · 术语词典”' }), '查通俗解释；每张卡片也列出“本卡术语”。'),
        h('li', null, h('b', { text: '两读' }), '每张地图默认“翻卡”，一张一张细读，卡片可翻面；也可以切换成“列表”通览。'),
        h('li', null, h('b', { text: '题跋' }), '古人观画后在卷尾题字，本站的同学反馈即“题跋”，公开展示，小组逐条回应。'),
        h('li', null, h('b', { text: '修志' }), '如同地方志代代续修，每次修改新增一个版本，不改写旧记录。'),
        h('li', null, h('b', { text: '存疑' }), '不知道的事明白写出，汇为“存疑”一卷，作为后续学习的入口。')));

    var meta = h('section', { class: 'ledger' },
      h('a', { href: '#updates' }, h('span', { class: 'brush', text: '修志' }), h('b', { class: 'mono', text: D.meta.version }), h('small', { text: '更新记录' })),
      h('a', { href: '#unknowns' }, h('span', { class: 'brush', text: '存疑' }), h('b', { text: '要紧 ' + D.keyQs.filter(function (k) { return k.status !== 'done'; }).length + ' 项' }), h('small', { text: '还没弄清的' })),
      h('a', { href: '#feedback' }, h('span', { class: 'brush', text: '题跋' }), h('b', { text: fb.state === 'ready' ? (fb.items.length ? fb.items.length + ' 则' + (pendingFb ? ' · ' + pendingFb + ' 待复' : '') : '0 则') : (fb.state === 'loading' ? '…' : '暂不可用') }), h('small', { text: '反馈与建议' })),
      h('a', { href: '#glossary' }, h('span', { class: 'brush', text: '释名' }), h('b', { text: (D.glossary || []).length + ' 词' }), h('small', { text: '术语词典' })),
      h('a', { href: '#review' }, h('span', { class: 'brush', text: '观画' }), h('b', { text: '三问' }), h('small', { text: '互评导览' })));

    return h('div', { class: 'wrap home' },
      scroll, hero,
      h('section', { class: 'section atlas-sec' },
        h('div', { class: 'section-head' }, h('h2', null, h('span', { class: 'brush', text: '舆图' }), h('small', { text: '三张地图合为一幅' })), h('a', { class: 'btn', href: '#atlas', text: '展开全幅 →' })),
        renderAtlas(true)),
      h('div', { class: 'duo' }, stele, fanli),
      q, meta);
  }

  /* ---------- 地图页：列表 / 翻卡两种读法 ---------- */
  var mapFilter = {};
  var deckState = {};
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  var readMode = store('lm-read-mode') === 'list' ? 'list' : 'flip'; // 默认翻卡
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function catHead(m, c, i, count, tag) {
    return h(tag || 'header', { class: 'cat-head' },
      h('span', { class: 'cat-num', 'aria-hidden': 'true', text: CN_NUM[i] }),
      h('div', { class: 'cat-title' },
        h('h2', null, h('span', { class: 'brush', text: c.name }), h('small', { text: count + ' 张' })),
        c.desc ? h('p', { text: c.desc }) : null));
  }

  function renderMap(key) {
    var m = D.maps[key];
    var nodes = D.nodes.filter(function (n) { return n.map === key; });
    var cats = m.categories.map(function (c, i) {
      return { c: c, i: i, list: nodes.filter(function (n) { return n.cat === c.id; }) };
    }).filter(function (x) { return x.list.length; });
    var f = mapFilter[key] || 'all';
    if (!cats.some(function (x) { return x.c.id === f; })) f = 'all';
    var body = h('div', { class: 'section map-body' });

    function fillList() {
      cats.forEach(function (x) {
        if (f !== 'all' && f !== x.c.id) return;
        body.appendChild(h('section', { class: 'cat cat-' + key, id: 'cat-' + key + '-' + x.c.id, 'aria-label': x.c.name },
          catHead(m, x.c, x.i, x.list.length),
          h('div', { class: 'cards' }, x.list.map(function (n) { return cardEl(n); }))));
      });
    }

    function fillDecks() {
      body.appendChild(h('p', { class: 'muted deck-hint', text: '选一叠卡片进入翻卡：一次只看一张，用左右按钮、键盘方向键，或在卡片上左右拖动来翻页。' }));
      body.appendChild(h('div', { class: 'decks' }, cats.map(function (x, di) {
        var dk = h('button', { type: 'button', class: 'deck deck-' + key, onclick: function () { setFilter(x.c.id); } },
          h('span', { class: 'deck-stack', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
          h('span', { class: 'cat-num', 'aria-hidden': 'true', text: CN_NUM[x.i] }),
          h('span', { class: 'deck-name brush', text: x.c.name }),
          h('span', { class: 'deck-desc', text: x.c.desc || '' }),
          h('span', { class: 'deck-count', text: x.list.length + ' 张 · 翻阅 →' }));
        dk.style.setProperty('--i', di);
        return dk;
      })));
    }

    function fillCarousel(x) {
      var st = deckState[key + ':' + x.c.id] = deckState[key + ':' + x.c.id] || { i: 0 };
      var list = x.list, N = list.length;
      if (st.i >= N) st.i = 0;
      // 身后露出的一叠卡片可以点：点它翻到下一张（读屏用户用“下一张”按钮）
      var stage = h('div', { class: 'flip-stage' },
        N > 1 ? h('div', { class: 'flip-ghost g1', 'aria-hidden': 'true', title: '下一张', onclick: function () { show(st.i + 1, 1); } }) : null,
        N > 2 ? h('div', { class: 'flip-ghost g2', 'aria-hidden': 'true', title: '下一张', onclick: function () { show(st.i + 1, 1); } }) : null);
      var cur = null, inner = null;
      var counter = h('span', { class: 'flip-count', 'aria-hidden': 'true' });
      var live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
      var dots = h('div', { class: 'flip-dots', role: 'group', 'aria-label': '跳到第几张' });
      var prev = h('button', { type: 'button', class: 'flip-btn prev', 'aria-label': '上一张', onclick: function () { show(st.i - 1, -1); } }, h('span', { 'aria-hidden': 'true', text: '‹' }));
      var next = h('button', { type: 'button', class: 'flip-btn next', 'aria-label': '下一张', onclick: function () { show(st.i + 1, 1); } }, h('span', { 'aria-hidden': 'true', text: '›' }));
      list.forEach(function (n, j) {
        dots.appendChild(h('button', { type: 'button', 'aria-label': '第 ' + (j + 1) + ' 张：' + n.title, onclick: function () { show(j, j > st.i ? 1 : -1); } }));
      });
      // 卡片翻面：正面是标题与一句话，背面是说明、与选题的关系和本卡术语
      function turn(toBack) {
        if (!inner) return;
        var on = toBack == null ? !inner.classList.contains('is-flipped') : toBack;
        inner.classList.toggle('is-flipped', on);
        inner.firstChild.inert = on; inner.lastChild.inert = !on;
        live.textContent = on ? '已翻到背面：说明与术语' : '已翻回正面';
        var b = (on ? inner.lastChild : inner.firstChild).querySelector('.flip-turn');
        if (b) b.focus({ preventScroll: true });
      }
      function backFace(n) {
        var tn = termNames(n);
        return h('article', { class: 'card big back ' + n.map },
          (n.plain ? null : h('span', { class: 'card-seal seal-sm s-' + n.verify, 'aria-hidden': 'true', text: SEAL[n.verify] })),
          h('div', { class: 'card-top' }, h('span', { class: 'chip map-' + n.map, text: '背面 · ' + catName(n) })),
          h('div', { class: 'card-main' },
            h('h3', { text: n.title }),
            h('p', { class: 'card-lead', text: n.what || (n.steps && (n.steps.problem + ' ' + n.steps.judgment)) || n.oneLine }),
            n.why ? h('p', { class: 'card-why' }, h('b', { text: '与选题的关系：' }), n.why) : null,
            tn.length ? h('p', { class: 'card-terms' }, h('span', { class: 'muted', text: '本卡术语：' }), tn.join('、')) : null),
          h('div', { class: 'card-foot' },
            h('button', { type: 'button', class: 'flip-turn', onclick: function (e) { e.stopPropagation(); turn(false); } }, turnIcon(), '翻回正面'),
            h('button', { type: 'button', class: 'open', 'aria-label': '查看详情：' + n.title, onclick: function (e) { openerEl = e.currentTarget; go('n-' + n.id); } }, '查看详情', h('span', { class: 'arr', text: '→' }))));
      }
      function show(j, dir) {
        j = (j + N) % N; st.i = j;
        var n = list[j], old = cur;
        var front = cardEl(n, { big: true, front: true, onFlip: function () { turn(true); } });
        var back = backFace(n);
        back.inert = true;
        // 点卡片（正面或背面）都是打开详情；翻面只用“翻面”按钮或 F 键
        back.addEventListener('click', function (e) { if (e.target.closest('button, a')) return; openerEl = back.querySelector('.open'); go('n-' + n.id); });
        inner = h('div', { class: 'flip-inner' }, front, back);
        // 三维变换下，个别时刻浏览器会把点击判给外层容器而不是卡面：这种情况同样打开详情
        inner.addEventListener('click', function (e) {
          if (e.target !== inner) return;
          var face = inner.classList.contains('is-flipped') ? back : front;
          openerEl = face.querySelector('.open'); go('n-' + n.id);
        });
        cur = h('div', { class: 'flip-slide' + (dir ? (dir > 0 ? ' from-right' : ' from-left') : ' deal'), role: 'group', 'aria-roledescription': '卡片', 'aria-label': (j + 1) + ' / ' + N + '：' + n.title },
          h('div', { class: 'flip-3d' }, inner));
        if (old) {
          old.inert = true; old.setAttribute('aria-hidden', 'true'); old.classList.remove('from-right', 'from-left', 'deal');
          if (dir && !REDUCE) { old.classList.add(dir > 0 ? 'leave-left' : 'leave-right'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 420); }
          else stage.removeChild(old);
        }
        stage.appendChild(cur);
        counter.textContent = (j + 1) + ' / ' + N;
        live.textContent = '第 ' + (j + 1) + ' 张，共 ' + N + ' 张：' + n.title;
        dots.querySelectorAll('button').forEach(function (b, k) { b.setAttribute('aria-current', k === j ? 'true' : 'false'); });
        prev.disabled = next.disabled = N < 2;
      }
      // 拖动或滑动翻页：横向移动超过 60px 才算，纵向滚动不受影响；鼠标悬停时卡片随指针轻微倾斜
      var sx = null, sy = 0, moved = false, swallow = false;
      stage.addEventListener('pointerdown', function (e) { if (e.button !== 0) return; sx = e.clientX; sy = e.clientY; moved = false; swallow = false; });
      stage.addEventListener('pointermove', function (e) {
        if (sx == null) {
          if (e.pointerType !== 'mouse' || REDUCE || !cur) return;
          var rc = cur.getBoundingClientRect(), px = (e.clientX - rc.left) / rc.width - 0.5, py = (e.clientY - rc.top) / rc.height - 0.5;
          var t3 = cur.firstChild; t3.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg'); t3.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
          t3.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(0) + '%'); t3.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(0) + '%');
          return;
        }
        var dx = e.clientX - sx;
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(e.clientY - sy)) { moved = true; if (cur) cur.style.transform = 'translateX(' + dx * 0.5 + 'px) rotate(' + dx * 0.02 + 'deg)'; }
      });
      function end(e) {
        if (sx == null) return;
        var dx = e.clientX - sx; sx = null;
        if (cur) cur.style.transform = '';
        // 只有真的拖过一段距离才算拖动，并吞掉随后那次点击；手抖几像素仍算点击
        if (moved && Math.abs(dx) > 40) swallow = true;
        if (moved && Math.abs(dx) > 60) show(st.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        moved = false;
      }
      stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
      stage.addEventListener('pointerleave', function (e) {
        end(e);
        if (cur) { var t3 = cur.firstChild; t3.style.setProperty('--ry', '0deg'); t3.style.setProperty('--rx', '0deg'); }
      });
      stage.addEventListener('click', function (e) { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);
      // 鼠标滚轮横向滑动（触控板左右滑）也能翻页
      var wheelLock = 0;
      stage.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
        e.preventDefault();
        var now = Date.now(); if (now - wheelLock < 500) return; wheelLock = now;
        show(st.i + (e.deltaX > 0 ? 1 : -1), e.deltaX > 0 ? 1 : -1);
      }, { passive: false });
      var region = h('section', { class: 'flip', 'aria-roledescription': '翻卡', 'aria-label': m.name + ' · ' + x.c.name, tabindex: '0',
        onkeydown: function (e) {
          if (e.target.closest('input, textarea')) return;
          if (e.key === 'ArrowRight') { e.preventDefault(); show(st.i + 1, 1); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); show(st.i - 1, -1); }
          else if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); turn(); }
        } },
        h('div', { class: 'flip-top' },
          h('button', { type: 'button', class: 'btn-ghost', text: '← 全部卡组', onclick: function () { setFilter('all'); } }),
          catHead(m, x.c, x.i, N, 'div'), counter),
        h('div', { class: 'flip-row' }, prev, stage, next), dots,
        h('p', { class: 'muted flip-help', text: '点卡片看详情 · 点两侧箭头、身后那叠卡片或按 ← → 翻页 · 也可以左右拖动 · “翻面”按钮或 F 键看背面' }), live);
      body.appendChild(region);
      show(st.i, 0);
    }

    function fill() {
      clear(body);
      body.className = 'section map-body mode-' + readMode;
      if (readMode === 'list') fillList();
      else if (f === 'all') fillDecks();
      else fillCarousel(cats.filter(function (x) { return x.c.id === f; })[0]);
      if (body.isConnected) revealIn(body);
    }
    function setFilter(id) {
      f = mapFilter[key] = id;
      filters.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === id)); });
      fill();
      // 让内容的开头停在吸顶工具条下方
      var head = document.querySelector('.top'), off = (head ? head.offsetHeight : 60) + toolbar.offsetHeight + 16;
      var y = body.getBoundingClientRect().top + window.scrollY - off;
      if (Math.abs(window.scrollY - y) > 40) window.scrollTo(0, Math.max(0, y));
      if (readMode === 'flip' && id !== 'all') { var r = body.querySelector('.flip'); if (r) r.focus({ preventScroll: true }); }
    }

    var filters = h('div', { class: 'filters', role: 'group', 'aria-label': '按分类筛选' },
      [{ id: 'all', name: '全部' }].concat(cats.map(function (x) { return x.c; })).map(function (c) {
        return h('button', { type: 'button', 'aria-pressed': String(f === c.id), dataset: { cat: c.id }, text: c.name, onclick: function () { setFilter(c.id); } });
      }));
    var modeSw = h('div', { class: 'mode-switch', role: 'group', 'aria-label': '阅读方式' },
      [['list', '列表', '一次看全'], ['flip', '翻卡', '一张一张细读']].map(function (md) {
        return h('button', { type: 'button', 'aria-pressed': String(readMode === md[0]), title: md[2], onclick: function (e) {
          readMode = md[0]; store('lm-read-mode', readMode);
          modeSw.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
          fill();
        } }, h('i', { class: 'ico ico-' + md[0], 'aria-hidden': 'true' }), md[1]);
      }));
    var toolbar = h('div', { class: 'filter-bar' }, h('div', { class: 'toolbar' }, modeSw, filters));

    fill();
    return h('div', { class: 'wrap map-page map-' + key },
      h('header', { class: 'map-head ' + key },
        h('div', { class: 'map-head-text' },
          h('span', { class: 'eyebrow', text: MAP_POETIC[key] + ' · ' + nodes.length + ' 张卡片 · ' + (m.layout === 'byCategory' ? '按势力划分' : '由浅到深') }),
          h('h1', null, h('span', { class: 'brush map-glyph', text: MAP_GLYPH[key] }), h('span', { class: 'map-name', text: m.name })),
          h('p', { class: 'lede', text: m.question }),
          h('p', { class: 'muted', text: m.help })),
        h('figure', { class: 'map-head-art' }, h('img', { src: IMG[key].src, alt: IMG[key].cap }), h('figcaption', { text: IMG[key].cap }))),
      m.guide ? renderGuide(key) : null,
      h('section', { class: 'section map-atlas', 'aria-label': m.name + '舆图' },
        h('div', { class: 'section-head' }, h('h2', null, h('span', { class: 'brush', text: SCENE[key].title }), h('small', { text: { domain: '沿山路而上，由浅入深', eco: '三方势力，一条江', cog: '循回廊入园，由浅入深' }[key] }))),
        renderScene(key)),
      toolbar, body);
  }

  /* 读图说明（地图上方）：三方势力各列代表，江流列共用渠道，再列三处碰撞与图例。数据见 maps.<key>.guide。 */
  function renderGuide(key) {
    var m = D.maps[key], G = m.guide;
    function cat(id) { return m.categories.find(function (c) { return c.id === id; }); }
    function repBtn(id) {
      var t = byId[id];
      return t ? h('li', null, h('button', { type: 'button', class: 'camp-rep', onclick: function (e) { openerEl = e.currentTarget; go('n-' + id); } }, t.title)) : null;
    }
    function camp(x, extra) {
      var c = cat(x.cat);
      return h('div', { class: 'camp camp-' + x.cat + (extra || '') },
        h('h3', null, h('span', { class: 'camp-num', 'aria-hidden': 'true', text: CN_NUM[m.categories.indexOf(c)] }), h('span', { class: 'brush', text: c.name })),
        h('p', { class: 'camp-desc', text: c.desc }),
        h('ul', { class: 'camp-reps', 'aria-label': c.name + '的代表' }, x.reps.map(repBtn)));
    }
    return h('section', { class: 'section map-guide g-' + key, 'aria-label': '读图说明' },
      h('div', { class: 'section-head' }, h('h2', null, h('span', { class: 'brush', text: '读图说明' }), G.sub ? h('small', { text: G.sub }) : null)),
      h('p', { class: 'guide-lead', text: G.lead }),
      h('div', { class: 'camps' }, G.camps.map(function (x) { return camp(x); })),
      G.river ? camp(G.river, ' camp-river') : null,
      h('h3', { class: 'guide-sub' }, h('span', { class: 'brush', text: G.linksTitle || '三处碰撞' })),
      h('ol', { class: 'clashes' }, (G.links || []).map(function (x) {
        return h('li', null,
          h('span', { class: 'clash-pair' }, h('b', { class: 'camp-tag camp-' + x.a, text: cat(x.a).name }), h('span', { class: 'x', text: G.sep || '×' }), h('b', { class: 'camp-tag camp-' + x.b, text: cat(x.b).name })),
          h('p', { text: x.text }),
          x.card ? h('a', { href: '#n-' + x.card, class: 'clash-more', text: (G.moreLabel || '看碰撞线：') + byId[x.card].title.replace(/^碰撞线：/, '') + ' →' }) : null);
      })),
      G.legend ? h('ul', { class: 'guide-legend', 'aria-label': '图例' }, G.legend.map(function (l) { return h('li', null, h('i', { class: 'lgd-' + l[0], 'aria-hidden': 'true', text: { gate: '关', quest: '壹', catseal: '贰' }[l[0]] || '' }), l[1]); })) : null);
  }

  function statusChips(n) {
    if (n.plain) return [];
    return [
      h('span', { class: 'chip v-' + n.verify, text: VERIFY[n.verify] || '未标' }),
      h('span', { class: 'chip', text: LEVEL[n.level] || LEVEL.unset }),
      n.draft ? h('span', { class: 'chip draft', text: '初稿' }) : null,
      n.template ? h('span', { class: 'chip draft', text: '待填写' }) : null
    ];
  }

  function turnIcon() {
    var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), pa = document.createElementNS(NS, 'path');
    sv.setAttribute('viewBox', '0 0 20 20'); sv.setAttribute('class', 'turn-ico'); sv.setAttribute('aria-hidden', 'true');
    pa.setAttribute('d', 'M16 10a6 6 0 1 1-2-4.5M16 3v4h-4');
    sv.appendChild(pa);
    return sv;
  }

  function cardEl(n, opts) {
    opts = opts || {};
    var c = openCount(n.id);
    var lead = opts.big && !opts.front ? (n.what || (n.steps && n.steps.problem) || '') : '';
    var card = h('article', { class: 'card ' + n.map + (opts.big ? ' big' : '') + (opts.front ? ' front' : ''), dataset: { id: n.id }, id: opts.big ? null : 'card-' + n.id },
      opts.front ? h('span', { class: 'card-watermark', 'aria-hidden': 'true', text: MAP_GLYPH[n.map] }) : null,
      (n.plain ? null : h('span', { class: 'card-seal seal-sm s-' + n.verify, 'aria-hidden': 'true', text: SEAL[n.verify] })),
      h('div', { class: 'card-top' }, h('span', { class: 'chip map-' + n.map, text: catName(n) }), n.method ? h('span', { class: 'chip', text: '方法：' + n.method }) : null),
      h('div', { class: 'card-main' }, h('h3', { text: n.title }), h('p', { text: n.oneLine }),
        opts.front && n.terms && n.terms.length ? h('p', { class: 'card-tags' }, termNames(n).map(function (t) { return h('span', { class: 'term-tag', text: t }); })) : null,
        lead ? h('p', { class: 'card-lead', text: lead }) : null,
        opts.big && !opts.front && n.terms && n.terms.length ? h('p', { class: 'card-terms' }, h('span', { class: 'muted', text: '本卡术语：' }), termNames(n).join('、')) : null),
      h('div', { class: 'card-foot' },
        statusChips(n),
        opts.onFlip ? h('button', { type: 'button', class: 'flip-turn', onclick: function (e) { e.stopPropagation(); opts.onFlip(); } }, turnIcon(), '翻面看说明') : null,
        c ? h('span', { class: 'chip fb', text: c + ' 条待回应反馈' }) : null,
        h('button', { type: 'button', class: 'open', 'aria-label': '查看详情：' + n.title, onclick: function (e) { openerEl = e.currentTarget; go('n-' + n.id); } }, '查看详情', h('span', { class: 'arr', text: '→' }))));
    card.addEventListener('click', function (e) {
      if (e.target.closest('button, a')) return;
      openerEl = card.querySelector('.open');
      go('n-' + n.id);
    });
    return card;
  }

  var GL = {};
  (D.glossary || []).forEach(function (g) { GL[g.id] = g; });
  function termNames(n) { return (n.terms || []).filter(function (t) { return GL[t]; }).map(function (t) { return GL[t].term.replace(/（[^）]*）$/, ''); }); }

  /* ---------- 详情面板 ---------- */
  var panel = $('panel'), scrim = $('scrim'), panelBody = $('panelBody'), panelBack = $('panelBack');
  var stack = [];
  var openerEl = null;

  function openNode(id, opts) {
    opts = opts || {};
    var n = byId[id];
    if (!n) return;
    if (stack.length >= 2 && stack[stack.length - 2] === id) stack.pop();
    else if (stack[stack.length - 1] !== id) stack.push(id);
    if (panel.hidden) {
      if (!openerEl) { var cb = document.querySelector('#card-' + CSS.escape(id) + ' .open'); openerEl = cb || document.activeElement; }
      panel.hidden = false; scrim.hidden = false;
      document.body.style.overflow = 'hidden';
    }
    fillPanel(n);
    panelBody.scrollTop = 0;
    $('panelTitle') && $('panelTitle').focus();
  }

  function closePanel(opts) {
    opts = opts || {};
    if (panel.hidden) return;
    var first = stack[0];
    panel.hidden = true; scrim.hidden = true; stack = [];
    document.body.style.overflow = '';
    if (!opts.silent) {
      history.replaceState(null, '', '#' + current.route);
    }
    var target = (openerEl && document.body.contains(openerEl)) ? openerEl : (first && document.querySelector('#card-' + CSS.escape(first) + ' .open'));
    var card = first && document.getElementById('card-' + first);
    if (card) { card.classList.add('is-focus'); setTimeout(function () { card.classList.remove('is-focus'); }, 1600); }
    if (target) { target.focus({ preventScroll: false }); }
    openerEl = null;
  }

  $('panelClose').addEventListener('click', function () { closePanel(); });
  scrim.addEventListener('click', function () { closePanel(); });
  panelBack.addEventListener('click', function () {
    if (stack.length >= 2) go('n-' + stack[stack.length - 2]);
  });
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closePanel(); return; }
    if (e.key === 'Tab') {
      var f = panel.querySelectorAll('button, a[href], input, textarea, select, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function sec(title, kids) { return h('section', { class: 'd-sec' }, h('h3', { text: title }), kids); }

  function fillPanel(n) {
    clear(panelBody);
    panel.dataset.map = n.map;
    if (stack.length >= 2) {
      panelBack.hidden = false;
      panelBack.textContent = '← 返回：' + byId[stack[stack.length - 2]].title;
    } else panelBack.hidden = true;

    panelBody.appendChild(h('div', { class: 'panel-spine', 'aria-hidden': 'true' }, h('span', { class: 'brush', text: MAP_GLYPH[n.map] }), h('span', { class: 'spine-text', text: MAP_POETIC[n.map] })));
    panelBody.appendChild(h('div', { class: 'd-head' },
      n.plain ? null : h('span', { class: 'd-seal seal-sm s-' + n.verify, text: SEAL[n.verify] }),
      h('div', { class: 'd-tags' }, h('span', { class: 'chip map-' + n.map, text: D.maps[n.map].name + ' · ' + catName(n) }), n.method ? h('span', { class: 'chip', text: '方法：' + n.method }) : null),
      h('h2', { id: 'panelTitle', tabindex: '-1', text: n.title }),
      h('p', { text: n.oneLine }),
      h('div', { class: 'd-tags' }, statusChips(n)),
      n.draft && !n.plain ? h('p', { class: 'notice warn', text: '初稿：由 AI 协助起草，依据见“来源”，组员尚未复核。' }) : null));

    if (STEP_OF[n.id] != null) panelBody.appendChild(stepBar(n));

    // 我们的理解：组员自己的话，紧接标题
    if (n.understanding && n.understanding.length) {
      panelBody.appendChild(h('section', { class: 'd-sec d-understanding' }, h('h3', { text: '我们的理解' }), n.understanding.map(function (t) { return h('p', { text: t }); })));
    }

    if (n.terms && n.terms.length) {
      panelBody.appendChild(h('section', { class: 'd-terms', 'aria-label': '本卡术语' },
        h('span', { class: 'd-terms-title', text: '本卡术语' }),
        h('ul', null, n.terms.filter(function (t) { return GL[t]; }).map(function (t) {
          var g = GL[t];
          return h('li', null, h('a', { href: '#' + g.id, class: 'term-chip', text: g.term }), h('span', { text: g.plain }));
        }))));
    }
    if (n.what) panelBody.appendChild(sec('基本说明', h('p', { class: 'd-what', text: n.what })));
    if (n.example) panelBody.appendChild(h('p', { class: 'example', text: n.example }));
    if (n.steps) {
      var S = n.steps;
      panelBody.appendChild(sec('分析过程', h('ol', { class: 'steps' },
        [['具体问题', S.problem], ['用什么方法想', S.method], ['依据和比较', S.evidence], ['目前的判断', S.judgment], ['还有什么疑问', S.open]].map(function (r) {
          return h('li', null, h('b', { text: r[0] }), r[1]);
        }))));
    }
    if (n.form) {
      panelBody.appendChild(sec('填写项', h('dl', { class: 'form-list' }, n.form.map(function (f) {
        return h('div', null, h('dt', { text: f.k }), h('dd', { text: f.v }));
      }))));
    }
    if (n.routes) {
      panelBody.appendChild(sec('三条路线', h('div', { class: 'routes' }, n.routes.map(function (r) {
        return h('div', null, h('b', { text: r.name }), h('p', { text: r.q }), h('a', { href: '#n-' + r.start, text: '从这里开始：' + byId[r.start].title }));
      }))));
    }
    if (n.widget === 'audio-lab') panelBody.appendChild(audioLab());
    if (n.widget === 'fbank-lab') panelBody.appendChild(fbankLab());
    if (n.widget === 'cer-lab') panelBody.appendChild(cerLab());
    if (n.widget === 'wu-chart') panelBody.appendChild(wuChart());
    if (n.widget === 'course-table') panelBody.appendChild(courseTable(n));
    if (n.why) panelBody.appendChild(sec('和我们的题目有什么关系', h('p', { text: n.why })));
    if (n.flow) {
      panelBody.appendChild(sec('流经的势力', n.flow.map(function (b) {
        return h('div', { class: 'flow-branch' },
          h('b', { class: 'flow-name', text: b.name }),
          h('ol', { class: 'flow-steps' }, b.steps.map(function (st) {
            var t = byId[st.n];
            return h('li', { class: st.note ? '' : 'flow-source' },
              st.note ? h('span', { class: 'flow-hop' + (st.inferred ? ' inferred' : '') },
                st.gate ? gateChip() : null,
                st.note + (st.inferred && st.note.indexOf('推断') < 0 ? '（推断）' : '')) : null,
              h('button', { type: 'button', class: 'flow-node', onclick: function () { go('n-' + t.id); } }, t.title));
          })));
      })));
    } else if (FLOWS_AT[n.id]) {
      panelBody.appendChild(sec('所在' + catName(FLOWS_AT[n.id][0]), h('ul', { class: 'rel-list' }, FLOWS_AT[n.id].map(function (f) {
        var where = [];
        f.flow.forEach(function (b) { b.steps.forEach(function (st) { if (st.n === n.id) where.push(b.name.split('：')[0] + (st.note ? '：' + st.note : '：源头')); }); });
        return h('li', null, h('button', { type: 'button', onclick: function () { go('n-' + f.id); } },
          h('span', { class: 'rel-top' }, h('span', { class: 'rel-tag flow-tag', text: catName(f) }), h('span', { class: 'rel-title', text: f.title })),
          h('span', { class: 'rel-why', text: '在这条线上：' + where.join('；') })));
      }))));
    }

    if (n.facts && n.facts.length) {
      panelBody.appendChild(sec('可以确定的事实', h('ul', { class: 'facts' }, n.facts.map(function (f) {
        var srcs = [f.src, f.src2].filter(function (k) { return k && D.sources[k]; }).map(function (k) { return D.sources[k]; });
        return h('li', null, f.t, ' ', f.verify === 'pending' ? h('span', { class: 'chip v-pending', text: '待核实' }) : null,
          f.check && !n.plain ? h('span', { class: 'chip v-round1', title: f.check, text: /^(已复核|联网核实)/.test(f.check) ? f.check : '第一轮核实已完成 · 待组员复核' }) : null,
          srcs.length ? h('span', { class: 'src' }, '（来源：', srcs.map(function (x, i) {
            return [i ? '；' : '', x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: shortLabel(x.label) }) : shortLabel(x.label)];
          }), '）') : null);
      }))));
    }
    if (n.views && n.views.length) panelBody.appendChild(sec('我们的推测', h('ul', null, n.views.map(function (v) { return h('li', { text: v }); }))));
    if (n.learned && n.learned.length) panelBody.appendChild(sec('通过学习我们知道了', h('ul', { class: 'facts learned' }, n.learned.map(function (f) {
      var srcs = [f.src, f.src2].filter(function (k) { return k && D.sources[k]; }).map(function (k) { return D.sources[k]; });
      return h('li', null, f.t, ' ', f.pending ? h('span', { class: 'chip v-pending', text: '待核实' }) : null,
        srcs.length ? h('span', { class: 'src' }, '（来源：', srcs.map(function (x, i) {
          return [i ? '；' : '', x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: shortLabel(x.label) }) : shortLabel(x.label)];
        }), '）') : null);
    }))));
    var kqs = D.keyQs.filter(function (k) { return k.nodes.indexOf(n.id) >= 0; });
    if (kqs.length) panelBody.appendChild(sec('要紧的问题查到哪了', h('ul', { class: 'kq-mini' }, kqs.map(function (k) {
      return h('li', null, h('a', { href: '#' + k.id }, h('span', { class: 'chip ks-' + k.status, text: KSTAT[k.status] }), ' ', k.q));
    }))));
    if (n.unknowns && n.unknowns.length) panelBody.appendChild(sec('我们还不知道', h('ul', null, n.unknowns.map(function (v) { return h('li', { text: v }); }))));
    if (n.learn && n.learn.length) panelBody.appendChild(sec('以后去哪里学', h('ul', null, n.learn.map(function (v) { return h('li', { text: v }); }))));

    if (n.links && n.links.length) {
      var groups = {};
      n.links.forEach(function (l) { var t = byId[l.to]; (groups[t.map] = groups[t.map] || []).push(l); });
      panelBody.appendChild(sec('接着读', MAP_KEYS.filter(function (k) { return groups[k]; }).map(function (k) {
        return h('div', { class: 'd-sec' },
          h('span', { class: 'chip map-' + k, text: D.maps[k].name }),
          h('ul', { class: 'rel-list' }, groups[k].map(function (l) {
            var t = byId[l.to];
            return h('li', null, h('button', { type: 'button', onclick: function () { go('n-' + t.id); } },
              h('span', { class: 'rel-top' }, h('span', { class: 'rel-tag' + (l.inferred ? ' inferred' : ''), text: l.rel + (l.inferred ? ' · 推断' : '') }), h('span', { class: 'rel-title', text: t.title })),
              h('span', { class: 'rel-why', text: '理由：' + l.why })), l.gate ? gateChip() : null);
          })));
      })));
    }

    var srcIds = (n.sources || []).slice();
    (n.learned || []).forEach(function (f) { [f.src, f.src2].forEach(function (k) { if (k && srcIds.indexOf(k) < 0) srcIds.push(k); }); });
    srcIds = srcIds.filter(function (s) { return D.sources[s]; });
    panelBody.appendChild(sec('来源', srcIds.length ? h('ol', { class: 'src-list' }, srcIds.map(function (s) {
      var x = D.sources[s];
      return h('li', null, x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: x.label }) : x.label);
    })) : h('p', { class: 'muted', text: '暂无外部来源。本卡内容为本组计划或推断。' })));

    panelBody.appendChild(sec('这张卡片的变化', h('ul', { class: 'history' }, (n.history || []).map(function (x) {
      return h('li', null, h('a', { href: '#' + verHash(x.v), class: 'mono', text: x.v }), ' · ', x.note);
    }))));

    var related = fb.items.filter(function (x) { return x.target && x.target.node === n.id; });
    panelBody.appendChild(sec('关于这张卡片的反馈', [
      fb.state === 'loading' ? h('p', { class: 'muted', text: '反馈加载中…' }) :
        fb.state === 'error' ? h('p', { class: 'notice bad', text: fb.error }) :
          related.length ? h('ul', { class: 'fb-mini' }, related.map(function (x) {
            return h('li', null, h('a', { href: '#fb-' + x.id, class: 'mono', text: x.id }), ' ', h('span', { class: 'chip s-' + x.status, text: x.status }), ' ', x.type, '：', x.content.length > 60 ? x.content.slice(0, 60) + '…' : x.content);
          })) : h('p', { class: 'muted', text: '还没有反馈。' }),
      h('div', { class: 'd-actions' },
        h('button', { type: 'button', class: 'btn btn-primary', text: '对此内容提反馈', onclick: function () { pendingPrefill = { map: n.map, node: n.id }; go('feedback'); } }),
        h('button', { type: 'button', class: 'btn', text: '让 AI 唱反调', onclick: function () { pendingAsk = { mode: 'challenge', q: '“' + n.title + '”这张卡片的判断在什么条件下不成立？', focus: n.id }; go('ask'); } }))
    ]));
  }

  function stepBar(n) {
    var i = STEP_OF[n.id], S = D.quest.steps;
    function to(j, label) {
      if (!S[j]) return h('span');
      return h('button', { type: 'button', class: j > i ? 'nx' : 'pv', onclick: function () { go('n-' + S[j].node); } }, h('small', { text: label }), h('b', { text: S[j].say }));
    }
    var why = S[i + 1] ? linksBetween(n.id, S[i + 1].node)[0] : null;
    return h('nav', { class: 'step-bar', 'aria-label': '主线' },
      h('a', { class: 'sb-top', href: '#atlas-' + (i + 1) }, h('span', { class: 'q-seal', text: CN_NUM[i] }), h('span', { text: '主线第 ' + (i + 1) + ' 站，共 ' + S.length + ' 站' })),
      why ? h('p', { text: '接着走的理由：' + why.l.why + '。' }) : null,
      h('div', null, to(i - 1, '← 上一站'), to(i + 1, '下一站 →')));
  }
  function gateChip() {
    return h('a', { href: '#n-' + GATE_CARD, class: 'gate-chip', title: byId[GATE_CARD].title, text: '关 · 需取得同意' });
  }
  function shortLabel(s) { return s.length > 48 ? s.slice(0, 46) + '…' : s; }

  /* ---------- 小部件 ---------- */
  function renderAlignInto(out, al, refText, hypText) {
    var r = C.cer(refText, hypText);
    clear(out); clear(al);
    out.appendChild(h('span', { class: 'cer-big', text: (r.cer * 100).toFixed(2) + '%' }));
    out.appendChild(h('span', { text: '参考字数 N=' + r.n + ' · 替换 S=' + r.S + ' · 删除 D=' + r.D + ' · 插入 I=' + r.I }));
    r.ops.forEach(function (o) {
      var lab = { C: '', S: '替', D: '删', I: '插' }[o.op];
      al.appendChild(h('span', { class: o.op, title: o.op === 'S' ? '把“' + o.hyp + '”替换成“' + o.ref + '”' : '' },
        o.op === 'D' ? o.ref : o.hyp, h('small', { text: lab || '·' })));
    });
    return r;
  }

  function cerLab() {
    var samples = (D.asrEval && D.asrEval.samples) || [];
    var initRef = '我家里有两个大人和一个小孩儿', initHyp = '我家里有这样的证人我一个需要小孩';
    if (pendingCer) { initRef = pendingCer.ref; initHyp = pendingCer.hyp; pendingCer = null; }
    var ref = h('textarea', { id: 'cerRef', rows: '2' }); ref.value = initRef;
    var hyp = h('textarea', { id: 'cerHyp', rows: '2' }); hyp.value = initHyp;
    var out = h('div', { class: 'cer-out', 'aria-live': 'polite' });
    var al = h('div', { class: 'align', 'aria-label': '逐字对齐' });
    function run() { renderAlignInto(out, al, ref.value, hyp.value); }
    ref.addEventListener('input', run); hyp.addEventListener('input', run);
    var presets = [
      ['杭州话（57.14%）', '我家里有两个大人和一个小孩儿', '我家里有这样的证人我一个需要小孩'],
      ['播客，按吴语写法（45.45%）', '哦对的对的侬讲了对的哎哟这小米侬还是侬脑子好', '哦对了对了弄干了对了哎哟小米弄弄脑子好'],
      ['播客，按普通话意思（52.17%）', '哦对的对的你讲的是对的哎哟这小米你还是你脑子好', '哦对了对了弄干了对了哎哟小米弄弄脑子好'],
      ['苏州话，超过 100%（109.09%）', '维基百科自由的百科全书', '北七八颗只有一个八颗解释'],
      ['访谈，有杂音（60.53%）', '呃对伐现在实际上是新上海人越来越多了外加未来我觉着这群新上海人会得取代脱阿拉', '也就是这样子新上海人越来越多了那他未来无国的他最新上海人我都吃虐他了']
    ];
    var presetBar = samples.length ? h('div', { class: 'lab-presets', role: 'group', 'aria-label': '一键载入真实方言实测样例' },
      h('span', { class: 'muted', text: '载入实测样例：' }),
      presets.map(function (p) {
        return h('button', { type: 'button', class: 'preset-btn', text: p[0], onclick: function () { ref.value = p[1]; hyp.value = p[2]; run(); } });
      })) : null;
    run();
    return h('div', { class: 'widget' },
      h('span', { class: 'widget-title', text: '动手算一算：字错误率（CER）计算器' }),
      h('p', { class: 'muted', text: '默认是杭州话那段录音和 Whisper-small 写的字。可以换成下面的例子，也可以自己改字。比较前会去掉空格和标点。' }),
      presetBar,
      h('div', { class: 'cer-in' },
        h('label', { for: 'cerRef' }, '参考答案', ref),
        h('label', { for: 'cerHyp' }, '识别结果', hyp)),
      out, al);
  }

  function audioLab() {
    var E = D.asrEval;
    if (!E || !E.samples || !E.samples.length) return null;
    var idx = 0, modelKey = 'small', refMode = 'wu';
    var tabs = h('div', { class: 'lab-tabs', role: 'tablist', 'aria-label': '选择方言语音样本' });
    var audio = h('audio', { controls: true, preload: 'metadata', class: 'lab-audio' });
    var metaLine = h('div', { class: 'lab-meta' });
    var ctrlRow = h('div', { class: 'lab-switches' });
    var phonetic = h('p', { class: 'lab-note' });
    var compareBox = h('div', { class: 'lab-compare' });
    var cerOut = h('div', { class: 'cer-out', 'aria-live': 'polite' });
    var alignBox = h('div', { class: 'align', 'aria-label': '实测逐字对齐' });
    var analysis = h('p', { class: 'lab-analysis' });
    var actions = h('div', { class: 'lab-actions' });

    function draw() {
      var s = E.samples[idx];
      var hasDualRef = s.refWu !== s.refZh;
      if (!hasDualRef && refMode === 'zh') refMode = 'wu';
      clear(tabs);
      E.samples.forEach(function (it, i) {
        tabs.appendChild(h('button', {
          type: 'button', role: 'tab', 'aria-selected': String(i === idx),
          class: 'lab-tab' + (i === idx ? ' active' : ''),
          text: (i + 1) + '. ' + it.title,
          onclick: function () { idx = i; modelKey = 'small'; refMode = 'wu'; audio.src = E.samples[idx].src; draw(); }
        }));
      });
      if (!audio.getAttribute('src')) audio.src = s.src;

      clear(metaLine);
      var srcObj = s.sourceKey && D.sources[s.sourceKey];
      metaLine.appendChild(h('span', { class: 'chip map-domain', text: s.dialect }));
      metaLine.appendChild(h('span', { class: 'chip v-checked', text: s.license }));
      metaLine.appendChild(h('span', { class: 'chip', text: s.duration + ' 秒 · ' + s.snrNote }));
      if (srcObj && srcObj.url) {
        metaLine.appendChild(h('a', { href: srcObj.url, target: '_blank', rel: 'noopener noreferrer', class: 'lab-src-link', text: '查看原始出处 ↗' }));
      }

      clear(ctrlRow);
      var mGroup = h('div', { class: 'lab-pill-group', role: 'group', 'aria-label': '选择本地推理模型' },
        [['small', 'Whisper-small (244M)'], ['base', 'Whisper-base (74M)'], ['prompt', 'small + 中文提示词']].map(function (m) {
          return h('button', {
            type: 'button', 'aria-pressed': String(modelKey === m[0]), text: m[1],
            onclick: function () { modelKey = m[0]; updateScore(); ctrlRow.querySelectorAll('.lab-pill-group')[0].querySelectorAll('button').forEach(function (b, bi) { b.setAttribute('aria-pressed', String(['small', 'base', 'prompt'][bi] === modelKey)); }); }
          });
        }));
      ctrlRow.appendChild(mGroup);
      if (hasDualRef) {
        var rGroup = h('div', { class: 'lab-pill-group', role: 'group', 'aria-label': '选择评分参考规范' },
          [['wu', '按方言写法评'], ['zh', '按普通话意思评']].map(function (rm) {
            return h('button', {
              type: 'button', 'aria-pressed': String(refMode === rm[0]), text: rm[1],
              onclick: function () { refMode = rm[0]; updateScore(); rGroup.querySelectorAll('button').forEach(function (b, bi) { b.setAttribute('aria-pressed', String(['wu', 'zh'][bi] === refMode)); }); }
            });
          }));
        ctrlRow.appendChild(rGroup);
      }

      phonetic.textContent = '听的时候留意：' + s.phoneticNote;
      analysis.textContent = '错在哪里：' + s.analysis;
      updateScore();
    }

    function updateScore() {
      var s = E.samples[idx];
      var refText = refMode === 'zh' ? s.refZh : s.refWu;
      var hypText = modelKey === 'base' ? s.baseOut : (modelKey === 'prompt' ? (s.smallPromptOut || s.smallOut) : s.smallOut);
      var langBadge = modelKey === 'base' ? s.baseLang : (modelKey === 'prompt' ? '强制 zh + 中文提示词' : s.smallLang + ' · 耗时 ' + s.smallLatency + 's');
      clear(compareBox);
      compareBox.appendChild(h('div', { class: 'lab-line' }, h('span', { class: 'lab-k', text: refMode === 'zh' ? '参考答案（普通话）' : '参考答案（方言写法）' }), h('b', { text: refText })));
      compareBox.appendChild(h('div', { class: 'lab-line hyp' }, h('span', { class: 'lab-k', text: '模型写的（' + langBadge + '）' }), h('span', { text: hypText })));
      renderAlignInto(cerOut, alignBox, refText, hypText);
      clear(actions);
      actions.appendChild(h('a', { class: 'btn btn-seal', href: '#compare', text: '看六个模型并排 →' }));
      actions.appendChild(h('a', { class: 'btn', href: '#listen', text: '自己说一句 →' }));
      actions.appendChild(h('button', { type: 'button', class: 'btn', text: '拿去计算器改字 →', onclick: function () { pendingCer = { ref: refText, hyp: hypText }; go('n-d-cer'); } }));
      actions.appendChild(h('button', { type: 'button', class: 'btn', text: '看频谱 →', onclick: function () { go('n-d-features'); } }));
      actions.appendChild(h('button', { type: 'button', class: 'btn', text: '看我们改变了什么想法 →', onclick: function () { go('n-c-revision'); } }));
    }

    draw();
    return h('div', { class: 'widget audio-lab' },
      h('span', { class: 'widget-title', text: '听录音，看 Whisper 写了什么' }),
      h('p', { class: 'muted', text: E.runner + '。' + E.note }),
      tabs, metaLine, audio, ctrlRow, compareBox, cerOut, alignBox, phonetic, analysis, actions);
  }

  /* 声学特征观察台：纯 JS 解析 16 kHz 16-bit WAV，实时计算 25ms(400点)/10ms(160点) 短时傅里叶变换与 40 维对数梅尔频谱 */
  function fftRadix2(re, im) {
    var n = re.length, i, j = 0, k, half, step, ang, wr, wi, uRe, uIm, tRe, tIm;
    for (i = 1; i < n; i++) {
      var bit = n >> 1;
      while (j & bit) { j ^= bit; bit >>= 1; }
      j ^= bit;
      if (i < j) { var tr = re[i]; re[i] = re[j]; re[j] = tr; var ti = im[i]; im[i] = im[j]; im[j] = ti; }
    }
    for (step = 2; step <= n; step <<= 1) {
      half = step >> 1;
      ang = -2 * Math.PI / step;
      var wStepR = Math.cos(ang), wStepI = Math.sin(ang);
      for (i = 0; i < n; i += step) {
        wr = 1; wi = 0;
        for (k = 0; k < half; k++) {
          uRe = re[i + k]; uIm = im[i + k];
          tRe = wr * re[i + k + half] - wi * im[i + k + half];
          tIm = wr * im[i + k + half] + wi * re[i + k + half];
          re[i + k] = uRe + tRe; im[i + k] = uIm + tIm;
          re[i + k + half] = uRe - tRe; im[i + k + half] = uIm - tIm;
          var nwr = wr * wStepR - wi * wStepI;
          wi = wr * wStepI + wi * wStepR; wr = nwr;
        }
      }
    }
  }

  var melCache = {};
  function computeWavFbank(buf) {
    var dv = new DataView(buf);
    var pos = 12, dataOff = 44, dataLen = buf.byteLength - 44, sr = 16000;
    while (pos + 8 <= buf.byteLength) {
      var cid = String.fromCharCode(dv.getUint8(pos), dv.getUint8(pos + 1), dv.getUint8(pos + 2), dv.getUint8(pos + 3));
      var csz = dv.getUint32(pos + 4, true);
      if (cid === 'fmt ') sr = dv.getUint32(pos + 12, true) || 16000;
      if (cid === 'data') { dataOff = pos + 8; dataLen = Math.min(csz, buf.byteLength - dataOff); break; }
      pos += 8 + csz + (csz % 2);
    }
    var nSamples = Math.floor(dataLen / 2);
    var pcm = new Float32Array(nSamples);
    for (var i = 0; i < nSamples; i++) pcm[i] = dv.getInt16(dataOff + i * 2, true) / 32768;

    var winLen = Math.round(sr * 0.025), hopLen = Math.round(sr * 0.010), nFft = 512, nBins = 257, nMels = 40;
    var hann = new Float32Array(winLen);
    for (i = 0; i < winLen; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (winLen - 1));
    function hzToMel(f) { return 2595 * Math.log10(1 + f / 700); }
    function melToHz(m) { return 700 * (Math.pow(10, m / 2595) - 1); }
    var m0 = hzToMel(40), m1 = hzToMel(sr / 2);
    var melPts = new Float32Array(nMels + 2);
    for (i = 0; i < nMels + 2; i++) melPts[i] = Math.floor((nFft + 1) * melToHz(m0 + (m1 - m0) * i / (nMels + 1)) / sr);
    var nFrames = Math.max(1, Math.floor((nSamples - winLen) / hopLen) + 1);
    var frames = new Array(nFrames), gMin = 1e9, gMax = -1e9;
    var re = new Float64Array(nFft), im = new Float64Array(nFft), pow = new Float64Array(nBins);
    for (var fi = 0; fi < nFrames; fi++) {
      var st = fi * hopLen;
      re.fill(0); im.fill(0);
      for (i = 0; i < winLen && st + i < nSamples; i++) {
        var s0 = pcm[st + i] - 0.97 * (st + i > 0 ? pcm[st + i - 1] : 0);
        re[i] = s0 * hann[i];
      }
      fftRadix2(re, im);
      for (i = 0; i < nBins; i++) pow[i] = (re[i] * re[i] + im[i] * im[i]) / nFft;
      var mel = new Float32Array(nMels);
      for (var m = 0; m < nMels; m++) {
        var a = melPts[m], b = melPts[m + 1], c = melPts[m + 2], sum = 0;
        for (var k = a; k < b && k < nBins; k++) sum += pow[k] * (k - a) / Math.max(1, b - a);
        for (k = b; k < c && k < nBins; k++) sum += pow[k] * (c - k) / Math.max(1, c - b);
        var v = Math.log10(Math.max(1e-10, sum));
        mel[m] = v;
        if (v < gMin) gMin = v;
        if (v > gMax) gMax = v;
      }
      frames[fi] = mel;
    }
    return { pcm: pcm, sr: sr, winLen: winLen, hopLen: hopLen, nMels: nMels, frames: frames, min: Math.max(gMax - 5.2, gMin), max: gMax };
  }

  function fbankLab() {
    var E = D.asrEval;
    if (!E || !E.samples || !E.samples.length) return null;
    var idx = 0, selRatio = 0.32, parsed = null;
    var selBar = h('div', { class: 'lab-tabs', role: 'tablist', 'aria-label': '选择观察音频' });
    var audio = h('audio', { controls: true, preload: 'metadata', class: 'lab-audio' });
    var waveCv = h('canvas', { class: 'fbank-cv wave-cv', role: 'img', 'aria-label': '16 kHz 时域声波与 25 毫秒分析帧游标' });
    var specCv = h('canvas', { class: 'fbank-cv spec-cv', role: 'img', 'aria-label': '对数梅尔滤波器组频谱热力图（Log-Mel Fbank）' });
    var info = h('p', { class: 'lab-meta-line muted', 'aria-live': 'polite', text: '正在读取 16 kHz 采样数据并计算短时频谱…' });

    function heatColor(t) {
      t = Math.max(0, Math.min(1, t));
      if (t < 0.35) { var k1 = t / 0.35; return [Math.round(28 + 20 * k1), Math.round(24 + 56 * k1), Math.round(20 + 62 * k1)]; }
      if (t < 0.72) { var k2 = (t - 0.35) / 0.37; return [Math.round(48 + 132 * k2), Math.round(80 + 30 * k2), Math.round(82 - 36 * k2)]; }
      var k3 = (t - 0.72) / 0.28;
      return [Math.round(180 + 65 * k3), Math.round(110 + 115 * k3), Math.round(46 + 150 * k3)];
    }

    function paint() {
      if (!parsed || !waveCv.isConnected) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = waveCv.clientWidth || 640, wh = 96, sh = 156;
      waveCv.width = Math.round(w * dpr); waveCv.height = Math.round(wh * dpr);
      specCv.width = Math.round(w * dpr); specCv.height = Math.round(sh * dpr);
      var wctx = waveCv.getContext('2d'), sctx = specCv.getContext('2d');
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0); sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var cs = getComputedStyle(document.documentElement);
      var ink = cs.getPropertyValue('--domain').trim() || '#2f5f52';
      var seal = cs.getPropertyValue('--seal').trim() || '#b0352a';
      var paper = cs.getPropertyValue('--leaf').trim() || '#f8f2e5';

      // 1. Waveform + 25ms window highlight
      wctx.fillStyle = paper; wctx.fillRect(0, 0, w, wh);
      wctx.strokeStyle = 'rgba(120,100,80,0.25)'; wctx.beginPath(); wctx.moveTo(0, wh / 2); wctx.lineTo(w, wh / 2); wctx.stroke();
      var pcm = parsed.pcm, step = Math.max(1, Math.floor(pcm.length / w));
      wctx.strokeStyle = ink; wctx.lineWidth = 1;
      wctx.beginPath();
      for (var x = 0; x < w; x++) {
        var i0 = Math.floor(x * pcm.length / w), mn = 0, mx = 0;
        for (var j = 0; j < step && i0 + j < pcm.length; j++) { var v = pcm[i0 + j]; if (v < mn) mn = v; if (v > mx) mx = v; }
        wctx.moveTo(x + 0.5, (0.5 - mx * 0.46) * wh);
        wctx.lineTo(x + 0.5, (0.5 - mn * 0.46) * wh);
      }
      wctx.stroke();

      var fi = Math.min(parsed.frames.length - 1, Math.max(0, Math.round(selRatio * (parsed.frames.length - 1))));
      var tSec = (fi * parsed.hopLen) / parsed.sr;
      var wx = (fi * parsed.hopLen / pcm.length) * w;
      var ww = Math.max(4, (parsed.winLen / pcm.length) * w);
      wctx.fillStyle = 'rgba(176,53,42,0.22)'; wctx.fillRect(wx, 0, ww, wh);
      wctx.strokeStyle = seal; wctx.lineWidth = 1.5; wctx.strokeRect(wx + 0.5, 1, ww, wh - 2);

      // 2. Mel-spectrogram + right-hand single-frame Mel bar profile
      var barW = 68, mainW = Math.max(120, w - barW - 6);
      var off = document.createElement('canvas');
      off.width = parsed.frames.length; off.height = parsed.nMels;
      var octx = off.getContext('2d'), img = octx.createImageData(off.width, off.height);
      var span = (parsed.max - parsed.min) || 1;
      for (var fx = 0; fx < parsed.frames.length; fx++) {
        var fr = parsed.frames[fx];
        for (var m = 0; m < parsed.nMels; m++) {
          var c = heatColor((fr[m] - parsed.min) / span);
          var py = parsed.nMels - 1 - m, p = (py * off.width + fx) * 4;
          img.data[p] = c[0]; img.data[p + 1] = c[1]; img.data[p + 2] = c[2]; img.data[p + 3] = 255;
        }
      }
      octx.putImageData(img, 0, 0);
      sctx.fillStyle = '#1c1814'; sctx.fillRect(0, 0, w, sh);
      sctx.drawImage(off, 0, 0, mainW, sh);
      var sx = (fi / Math.max(1, parsed.frames.length - 1)) * mainW;
      sctx.strokeStyle = '#fff8ec'; sctx.lineWidth = 1.5;
      sctx.beginPath(); sctx.moveTo(sx, 0); sctx.lineTo(sx, sh); sctx.stroke();

      // Single-frame 40-Mel vector bar on the right
      var curMel = parsed.frames[fi];
      var rowH = sh / parsed.nMels;
      for (m = 0; m < parsed.nMels; m++) {
        var norm = Math.max(0, Math.min(1, (curMel[m] - parsed.min) / span));
        var cc = heatColor(norm);
        sctx.fillStyle = 'rgb(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ')';
        sctx.fillRect(mainW + 6, sh - (m + 1) * rowH, Math.max(2, norm * (barW - 8)), Math.max(1, rowH - 0.5));
      }
      sctx.fillStyle = 'rgba(255,248,236,0.82)'; sctx.font = '11px sans-serif';
      sctx.fillText('8 kHz', 6, 13); sctx.fillText('0 Hz', 6, sh - 5); sctx.fillText('单帧向量', mainW + 8, 13);

      info.textContent = '采样率 ' + parsed.sr + ' Hz · 总帧数 ' + parsed.frames.length + ' 帧（窗长 ' + parsed.winLen + ' 点 = 25 ms，帧移 ' + parsed.hopLen + ' 点 = 10 ms）· 当前选中第 ' + (fi + 1) + ' 帧（' + tSec.toFixed(2) + 's，右侧为该帧提取出的 40 维梅尔能量向量）';
    }

    function pickAt(ev, cv) {
      var rc = cv.getBoundingClientRect();
      var mainW = cv === specCv ? Math.max(120, rc.width - 74) : rc.width;
      selRatio = Math.max(0, Math.min(1, (ev.clientX - rc.left) / mainW));
      paint();
    }
    [waveCv, specCv].forEach(function (cv) {
      var dragging = false;
      cv.addEventListener('pointerdown', function (e) { dragging = true; pickAt(e, cv); });
      cv.addEventListener('pointermove', function (e) { if (dragging) pickAt(e, cv); });
      window.addEventListener('pointerup', function () { dragging = false; });
    });
    audio.addEventListener('timeupdate', function () {
      if (audio.duration > 0) { selRatio = Math.min(1, audio.currentTime / audio.duration); paint(); }
    });
    window.addEventListener('resize', function () { if (parsed && waveCv.isConnected) paint(); });

    function loadSample(i) {
      idx = i; parsed = null;
      var s = E.samples[idx];
      audio.src = s.src;
      clear(selBar);
      E.samples.forEach(function (it, k) {
        selBar.appendChild(h('button', {
          type: 'button', role: 'tab', 'aria-selected': String(k === idx),
          class: 'lab-tab' + (k === idx ? ' active' : ''),
          text: it.title,
          onclick: function () { loadSample(k); }
        }));
      });
      info.textContent = '正在解析 ' + s.title + ' 的 16 kHz PCM 波形与梅尔频谱…';
      fetch(s.src).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        parsed = computeWavFbank(buf);
        setTimeout(paint, 0);
      }).catch(function () {
        info.textContent = '当前环境未能直接读取音频字节流，请点击上方播放器试听。';
      });
    }

    loadSample(0);
    return h('div', { class: 'widget fbank-lab' },
      h('span', { class: 'widget-title', text: '声学观察台：从 16 kHz 波形到 25 ms 分帧与对数梅尔频谱（Fbank）' }),
      h('p', { class: 'muted', text: '点击或拖动下方波形/频谱任意位置，观察 25 毫秒分析窗（朱砂框）如何把一维气压波动切成单帧梅尔特征向量；切换“播客（42.3 dB）”与“访谈（11.3 dB）”可直观对比底噪对频谱纹理的污染。' }),
      selBar, audio, waveCv, specCv, info);
  }

  function wuChart() {
    var rows = [
      ['Gemini-2.5-pro', 89.99, ''], ['Whisper-medium（原版）', 78.24, 'base'], ['Paraformer', 64.92, ''],
      ['SenseVoice-small', 46.85, ''], ['腾讯云 ASR', 29.48, ''], ['Qwen3-ASR', 29.31, ''],
      ['Whisper-medium-Wu', 14.33, 'wu'], ['Step-Audio2-Wu-ASR', 12.85, 'wu']
    ];
    var W = 560, L = 170, R = 56, rowH = 26, top = 8, axisH = 24;
    var H = top + rows.length * rowH + axisH;
    var x = function (v) { return L + (W - L - R) * v / 100; };
    var ns = 'http://www.w3.org/2000/svg';
    function s(tag, attrs, text) {
      var el = document.createElementNS(ns, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (text != null) el.textContent = text;
      return el;
    }
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'WenetSpeech-Wu-Bench ASR 测试集字错误率对比，数值越低越好' });
    [0, 25, 50, 75, 100].forEach(function (t) {
      svg.appendChild(s('line', { x1: x(t), x2: x(t), y1: top, y2: top + rows.length * rowH, class: 'grid' }));
      svg.appendChild(s('text', { x: x(t), y: H - 6, 'text-anchor': 'middle', 'font-size': '11' }, t + '%'));
    });
    rows.forEach(function (r, i) {
      var y = top + i * rowH;
      svg.appendChild(s('text', { x: L - 8, y: y + rowH / 2 + 4, 'text-anchor': 'end', 'font-size': '12' }, r[0]));
      svg.appendChild(s('rect', { x: L, y: y + 5, width: Math.max(1, x(r[1]) - L), height: rowH - 10, rx: 2, class: 'bar ' + r[2] }));
      svg.appendChild(s('text', { x: x(r[1]) + 6, y: y + rowH / 2 + 4, 'font-size': '12', class: 'val' }, r[1].toFixed(2)));
    });
    return h('figure', { class: 'widget chart' },
      h('span', { class: 'widget-title', text: '吴语 ASR 测试集上的字错误率（越低越好）' }),
      h('div', { class: 'table-wrap' }, svg),
      h('figcaption', { class: 'muted' }, '橙色：未经吴语训练的原版 Whisper-medium；绿色：用吴语数据微调或训练的模型；灰色：其他通用模型。数据：WenetSpeech-Wu 仓库 ASR 排行表，“WS-Wu-Bench ASR”一列。测试集含上海话、苏州话与混说语音，不含单列的杭州话。', h('a', { href: D.sources.wuRepo.url, target: '_blank', rel: 'noopener noreferrer', text: '查看原表' })));
  }

  function courseTable(n) {
    return h('div', { class: 'widget' },
      h('span', { class: 'widget-title', text: '培养要求 → 要练的能力 → 浙江大学对应课程 → 关系 → 对应卡片 → 学完能动手做什么' }),
      h('div', { class: 'table-wrap' }, h('table', null,
        h('thead', null, h('tr', null, ['培养要求', '要练的能力', n.verify === 'checked' ? '浙江大学对应课程' : '课程（待核实）', '关系', '对应卡片', '学完可以动手做'].map(function (t) { return h('th', { scope: 'col', text: t }); }))),
        h('tbody', null, n.courseRows.map(function (r) {
          return h('tr', null, h('td', { text: r.req }), h('td', { text: r.ability }), h('td', { text: r.course }), h('td', { text: r.kind }),
            h('td', null, h('a', { href: '#n-' + r.concept, text: byId[r.concept].title })), h('td', { text: r.practice }));
        })))));
  }

  /* ---------- 问地图 ---------- */
  var askState = { mode: 'explain', q: '', focus: '', busy: false, result: null };
  function renderAsk() {
    if (pendingAsk) { askState.mode = pendingAsk.mode; askState.q = pendingAsk.q; askState.focus = pendingAsk.focus; askState.result = null; }
    var autoRun = Boolean(pendingAsk); pendingAsk = null;
    var input = h('input', { id: 'askQ', type: 'text', maxlength: '300', placeholder: '例如：为什么加方言数据比换大模型更有效？', 'aria-label': '你的问题' });
    input.value = askState.q;
    var out = h('div', { 'aria-live': 'polite' });
    var btn = h('button', { type: 'submit', class: 'btn btn-primary', text: '提问' });
    var modes = h('div', { class: 'modes', role: 'group', 'aria-label': '提问方式' }, Object.keys(C.MODES).map(function (k) {
      var desc = { explain: '解释概念与关系', compare: '比较两种方案', path: '需要什么基础、去哪学', challenge: '找出判断不成立的条件' }[k];
      return h('button', { type: 'button', 'aria-pressed': String(askState.mode === k), onclick: function (e) {
        askState.mode = k; modes.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
      } }, C.MODES[k].name, h('small', { text: desc }));
    }));
    var samples = [
      ['explain', '端到端识别和 Kaldi 有什么区别？'],
      ['compare', '比较 Whisper 和 FunASR 在吴语上的表现'],
      ['path', '想学会微调语音模型，需要先学什么？'],
      ['challenge', '“加方言数据比换模型更有效”这个判断在什么条件下不成立？']
    ];
    function showResult() {
      clear(out);
      var r = askState.result;
      if (!r) return;
      if (r.loading) { out.appendChild(h('p', { class: 'muted', text: '正在检索地图并生成回答…' })); return; }
      var box = h('div', { class: 'answer' });
      if (r.error) box.appendChild(h('p', { class: 'notice bad', text: r.error }));
      if (r.note) box.appendChild(h('p', { class: r.local ? 'notice ok' : 'muted', text: r.note }));
      if (r.answer) {
        r.answer.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (para) {
          var p = h('p');
          var re = /\[\[([a-z0-9\-]+)\]\]/gi, last = 0, m, cited = false;
          while ((m = re.exec(para))) {
            append(p, para.slice(last, m.index));
            var t = byId[m[1]];
            if (t) { cited = true; append(p, h('button', { type: 'button', class: 'cite map-' + t.map, title: t.title, text: t.title.length > 14 ? t.title.slice(0, 13) + '…' : t.title, onclick: function (id) { return function () { go('n-' + id); }; }(t.id) })); }
            last = re.lastIndex;
          }
          append(p, para.slice(last));
          if (!cited) p.className = 'uncited';
          box.appendChild(p);
        });
        if (r.removed) box.appendChild(h('p', { class: 'muted', text: '已移除 ' + r.removed + ' 处指向地图外的引用。' }));
      }
      if (r.context && r.context.length) {
        box.appendChild(h('div', { class: 'ctx' }, h('span', { class: 'muted', text: r.answer ? '本次检索到的卡片：' : '相关卡片：' }),
          r.context.filter(function (id) { return byId[id]; }).map(function (id) {
            var t = byId[id];
            return h('button', { type: 'button', class: 'cite map-' + t.map, text: t.title, onclick: function () { go('n-' + id); } });
          })));
      }
      box.appendChild(h('p', { class: 'muted', text: 'AI 回答只是帮助你找到相关卡片，不能作为事实证据。请点开卡片看原始来源。' }));
      out.appendChild(box);
    }
    function submit(e) {
      if (e) e.preventDefault();
      var q = input.value.trim();
      if (!q || askState.busy) return;
      askState.q = q; askState.busy = true; btn.disabled = true;
      askState.result = { loading: true }; showResult();
      Backend.ask(askState.mode, q, askState.focus).then(function (r) {
        askState.result = r || { error: '没有收到回答。' };
      }).finally(function () { askState.busy = false; btn.disabled = false; askState.focus = ''; showResult(); });
    }
    var form = h('form', { class: 'ask', onsubmit: submit },
      modes,
      h('div', { class: 'ask-row' }, input, btn),
      h('div', { class: 'samples' }, h('span', { class: 'muted', text: '试试：' }), samples.map(function (s) {
        return h('button', { type: 'button', text: s[1], onclick: function () {
          input.value = s[1]; askState.mode = s[0];
          modes.querySelectorAll('button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(Object.keys(C.MODES)[i] === s[0])); });
          submit();
        } });
      })));
    showResult();
    if (autoRun) setTimeout(submit, 0);
    return h('div', { class: 'wrap' },
      pageHead('问津', '问地图 · 地图相关的 AI 能力', '“问津”：古人向人打听渡口在哪里',
        '先在三张地图里检索最相关的卡片，再让大模型只依据这些卡片回答。每句话都要标出依据卡片；指向地图外的引用会被删除，没有引用的段落会被标出。地图里没有的内容，它应当回答“没有依据”。'),
      form, out);
  }

  /* ---------- 反馈 ---------- */
  var fbFilter = { map: 'all', status: 'all' };
  function renderFeedback(focusId) {
    var pre = pendingPrefill || {}; pendingPrefill = null;
    var mapSel = h('select', { id: 'fbMap' },
      h('option', { value: 'site', text: '全站' }),
      MAP_KEYS.map(function (k) { return h('option', { value: k, text: D.maps[k].name }); }));
    var nodeSel = h('select', { id: 'fbNode' });
    function fillNodes() {
      clear(nodeSel);
      if (mapSel.value === 'site') { nodeSel.appendChild(h('option', { value: '', text: '（整个网站）' })); nodeSel.disabled = true; return; }
      nodeSel.disabled = false;
      nodeSel.appendChild(h('option', { value: '', text: '（整张地图）' }));
      D.nodes.filter(function (n) { return n.map === mapSel.value; }).forEach(function (n) { nodeSel.appendChild(h('option', { value: n.id, text: n.title })); });
    }
    mapSel.value = pre.map || 'site'; fillNodes(); nodeSel.value = pre.node || '';
    mapSel.addEventListener('change', fillNodes);

    var typeSel = h('select', { id: 'fbType', required: true }, h('option', { value: '', text: '请选择' }), TYPES.map(function (t) { return h('option', { value: t, text: t }); }));
    var dimSel = h('select', { id: 'fbDim' }, h('option', { value: '', text: '（不选）' }), D.review.dims.map(function (d) { return h('option', { value: d.id, text: d.name }); }));
    if (pre.dim) dimSel.value = pre.dim;
    var content = h('textarea', { id: 'fbContent', maxlength: '1000', required: true, placeholder: '哪里有问题？为什么有疑问？建议怎样修改？' });
    var link = h('input', { id: 'fbLink', type: 'url', maxlength: '300', placeholder: 'https://…' });
    var nick = h('input', { id: 'fbNick', type: 'text', maxlength: '20', placeholder: '默认匿名' });
    var msg = h('div', { 'aria-live': 'polite' });
    var btn = h('button', { type: 'submit', class: 'btn btn-primary', text: '提交反馈' });

    function onSubmit(e) {
      e.preventDefault();
      clear(msg);
      var c = content.value.trim();
      if (!c) { msg.appendChild(h('p', { class: 'notice bad', text: '请填写具体内容。' })); content.focus(); return; }
      if (!typeSel.value) { msg.appendChild(h('p', { class: 'notice bad', text: '请选择反馈类型。' })); typeSel.focus(); return; }
      var l = link.value.trim();
      if (l && !safeHref(l)) { msg.appendChild(h('p', { class: 'notice bad', text: '参考链接必须以 http:// 或 https:// 开头。' })); link.focus(); return; }
      btn.disabled = true; btn.textContent = '正在提交…';
      Backend.submit({
        target: { map: mapSel.value, node: mapSel.value === 'site' ? '' : nodeSel.value },
        type: typeSel.value, dim: dimSel.value, content: c, link: l, nickname: nick.value.trim()
      }).then(function (item) {
        content.value = ''; link.value = '';
        msg.appendChild(h('p', { class: 'notice ok' }, '提交成功，编号 ', h('a', { href: '#fb-' + item.id, class: 'mono', text: item.id }), '。小组会在核实后回复。'));
        drawList();
      }).catch(function (err) {
        msg.appendChild(h('p', { class: 'notice bad', text: '提交失败：' + (err && err.message || '未知错误') + '。你填写的内容已保留，可以直接重试。' }));
      }).finally(function () { btn.disabled = false; btn.textContent = '提交反馈'; });
    }

    var form = h('form', { class: 'form', onsubmit: onSubmit, novalidate: true },
      h('h2', null, h('span', { class: 'brush', text: '落款题跋' }), h('small', { text: '提交反馈' })),
      h('div', { class: 'row2' },
        h('div', { class: 'field' }, h('label', { for: 'fbMap', text: '反馈对象' }), mapSel),
        h('div', { class: 'field' }, h('label', { for: 'fbNode', text: '具体条目' }), nodeSel)),
      h('div', { class: 'row2' },
        h('div', { class: 'field' }, h('label', { for: 'fbType', text: '类型（必选）' }), typeSel),
        h('div', { class: 'field' }, h('label', { for: 'fbDim', text: '互评维度（可选）' }), dimSel)),
      h('div', { class: 'field' }, h('label', { for: 'fbContent', text: '具体内容（必填）' }), h('span', { class: 'hint', text: '请写清：哪里有问题、为什么有疑问、建议怎样修改。最多 1000 字。' }), content),
      h('div', { class: 'row2' },
        h('div', { class: 'field' }, h('label', { for: 'fbLink', text: '依据或参考链接（选填）' }), link),
        h('div', { class: 'field' }, h('label', { for: 'fbNick', text: '昵称（选填）' }), nick)),
      h('p', { class: 'notice warn', text: '反馈内容将公开展示，请勿填写个人隐私、账号凭据或敏感信息。不需要填写学号或手机号。' }),
      h('div', null, btn), msg);

    var listWrap = h('div', { class: 'section' });
    var mapF = h('select', { id: 'fbFilterMap', 'aria-label': '按地图筛选' }, h('option', { value: 'all', text: '全部地图' }), h('option', { value: 'site', text: '全站' }), MAP_KEYS.map(function (k) { return h('option', { value: k, text: D.maps[k].name }); }));
    var stF = h('select', { id: 'fbFilterStatus', 'aria-label': '按处理状态筛选' }, h('option', { value: 'all', text: '全部状态' }), STATUSES.map(function (s) { return h('option', { value: s, text: s }); }));
    mapF.value = fbFilter.map; stF.value = fbFilter.status;
    mapF.addEventListener('change', function () { fbFilter.map = mapF.value; drawList(); });
    stF.addEventListener('change', function () { fbFilter.status = stF.value; drawList(); });
    var listBody = h('div');

    function drawList() {
      clear(listBody);
      if (fb.state === 'loading') { listBody.appendChild(h('p', { class: 'muted', text: '反馈加载中…' })); return; }
      if (fb.state === 'error') {
        listBody.appendChild(h('div', { class: 'notice bad' }, h('p', { text: fb.error }), h('button', { type: 'button', class: 'btn', text: '重试', onclick: function () { Backend.refresh(); } })));
        return;
      }
      var items = fb.items.filter(function (x) {
        return (fbFilter.map === 'all' || x.target.map === fbFilter.map) && (fbFilter.status === 'all' || x.status === fbFilter.status);
      });
      if (!fb.items.length) { listBody.appendChild(h('p', { class: 'muted', text: '暂无反馈。欢迎提出第一条。' })); return; }
      if (!items.length) { listBody.appendChild(h('p', { class: 'muted', text: '没有符合筛选条件的反馈。' })); return; }
      listBody.appendChild(h('ul', { class: 'fb-list' }, items.map(fbItem)));
      if (focusId) {
        var el = document.getElementById('fb-' + focusId);
        if (el) { el.classList.add('is-focus'); el.scrollIntoView({ block: 'center' }); }
        focusId = null;
      }
    }

    function fbItem(x) {
      var t = x.target || {};
      var targetEl = t.node && byId[t.node]
        ? h('a', { href: '#n-' + t.node, text: D.maps[t.map].name + ' · ' + byId[t.node].title })
        : h('span', { text: t.map && D.maps[t.map] ? D.maps[t.map].name + '（整张地图）' : '全站' });
      var dim = D.review.dims.find(function (d) { return d.id === x.dim; });
      var href = x.link && safeHref(x.link);
      var li = h('li', { class: 'fb-item', id: 'fb-' + x.id },
        h('header', null, h('span', { class: 'mono', text: x.id }), h('span', { class: 'chip s-' + x.status, text: x.status }), h('span', { class: 'chip', text: x.type }), dim ? h('span', { class: 'chip', text: '维度：' + dim.name }) : null, targetEl),
        h('p', { class: 'content', text: x.content }),
        href ? h('p', null, '参考：', h('a', { href: href, target: '_blank', rel: 'noopener noreferrer nofollow', text: href })) : null,
        x.reply ? h('div', { class: 'reply' }, h('b', { text: '小组回复' + (x.replyAt ? ' · ' + fmtTime(x.replyAt) : '') }), x.reply) : null,
        h('footer', null, h('span', { text: '昵称：' + (x.nickname || '匿名') + '（自填，不代表身份）' }), h('span', { text: '提交于 ' + fmtTime(x.createdAt) }),
          x.version ? h('a', { href: '#' + verHash(x.version), text: '对应版本 ' + x.version }) : null));
      if (Backend.canAdmin()) li.appendChild(adminRow(x));
      return li;
    }

    function adminRow(x) {
      var st = h('select', { 'aria-label': '状态' }, STATUSES.map(function (s) { return h('option', { value: s, text: s }); })); st.value = x.status;
      var rp = h('textarea', { 'aria-label': '小组回复', rows: '2', placeholder: '已修改 / 暂缓处理 / 不采纳，并写明理由' }); rp.value = x.reply || '';
      var vv = h('input', { 'aria-label': '对应版本', placeholder: 'v0.2' }); vv.value = x.version || '';
      var m = h('span', { class: 'muted' });
      var b = h('button', { type: 'button', class: 'btn', text: '保存处理结果', onclick: function () {
        b.disabled = true; m.textContent = '保存中…';
        Backend.adminUpdate(x.id, { status: st.value, reply: rp.value.trim(), version: vv.value.trim() })
          .then(function () { m.textContent = '已保存'; })
          .catch(function (e) { m.textContent = '保存失败：' + (e && e.message || ''); })
          .finally(function () { b.disabled = false; });
      } });
      return h('div', { class: 'admin-row' }, h('span', { class: 'muted', text: '管理（仅编辑者可见，由共享存储规则强制）' }), h('div', { class: 'row2' }, st, vv), rp, h('div', null, b, ' ', m));
    }

    listeners = [drawList];
    drawList();
    return h('div', { class: 'wrap' },
      pageHead('题跋', '反馈与建议', '古人观画后在卷尾题字；同学反馈 → 我们怎样核实 → 修改了什么 → 为什么调整或保留',
        '反馈保存在服务器的共享存储中，所有人都能看到同一份。状态和小组回复只能由小组在受保护的管理入口修改。“已处理”不等于采纳；不采纳也会写明理由。'),
      h('div', { class: 'fb-layout' }, form,
        h('section', { class: 'section', 'aria-labelledby': 'fbListTitle' },
          h('div', { class: 'section-head' }, h('h2', { id: 'fbListTitle' }, h('span', { class: 'brush', text: '诸家题跋' }), h('small', { text: '已有反馈' })), h('span', { class: 'grow' }), mapF, stF),
          listBody)));
  }

  /* ---------- 更新记录 ---------- */
  function renderUpdates(focus) {
    var list = h('ol', { class: 'updates', reversed: true }, D.updates.map(function (u, i) {
      var d = h('details', { class: 'ver', id: verHash(u.v), open: (i === 0 || focus === verHash(u.v)) ? true : null },
        h('summary', null, h('span', { class: 'v', text: u.v }), h('span', { class: 'muted', text: u.date }), h('span', { text: u.summary })),
        h('dl', null, [
          ['涉及地图与条目', u.scope], ['具体修改', u.changes], ['修改原因与依据', u.reason], ['尚存问题', u.issues],
          ['下一步计划', u.next], ['实际分工', u.division], ['检查结果', u.checks]
        ].map(function (r) { return [h('dt', { text: r[0] }), h('dd', { text: r[1] || '待填写' })]; }),
        h('dt', { text: '相关反馈' }),
        h('dd', null, (u.feedback && u.feedback.length) ? u.feedback.map(function (id) { return h('a', { href: '#fb-' + id, class: 'mono', text: id + ' ' }); }) : '无')));
      return h('li', null, d);
    }));
    setTimeout(function () { if (focus) { var el = document.getElementById(focus); if (el) el.scrollIntoView({ block: 'start' }); } }, 0);
    return h('div', { class: 'wrap' },
      pageHead('修志', '更新记录', '如同方志代代续修 · 按时间倒序 · 只记录实际完成的工作',
        '每次修改新增一个版本，不覆盖历史。修志说明已经发生的修改；问题和建议请到“题跋”。'),
      list);
  }

  /* ---------- 未知清单 ---------- */
  function collectUnknowns() {
    var out = [];
    D.nodes.forEach(function (n) {
      (n.unknowns || []).forEach(function (u) { out.push({ n: n, kind: '还不知道', t: u }); });
      (n.facts || []).forEach(function (f) { if (f.verify === 'pending') out.push({ n: n, kind: '待核实', t: f.t }); });
      (n.learned || []).forEach(function (f) { if (f.pending && !f.key) out.push({ n: n, kind: '待核实', t: f.t }); });
    });
    return out;
  }
  function verificationBlock() {
    var V = D.verification;
    if (!V) return null;
    var isDone = function (x) { return x.status === 'verified' || x.status === 'round1'; };
    var done = V.items.filter(isDone), todo = V.items.filter(function (x) { return !isDone(x); });
    function item(x) {
      var n = byId[x.node];
      return h('li', null,
        h('div', { class: 'vf-top' }, h('b', { text: x.item }), n ? h('button', { type: 'button', class: 'vf-card', text: n.title.length > 14 ? n.title.slice(0, 13) + '… →' : n.title + ' →', title: n.title, onclick: function () { go('n-' + n.id); } }) : null),
        h('p', { text: x.result }),
        x.sources.length ? h('p', { class: 'src' }, '依据：', x.sources.map(function (k, i) {
          var sx = D.sources[k]; if (!sx) return null;
          return [i ? '；' : '', sx.url ? h('a', { href: sx.url, target: '_blank', rel: 'noopener noreferrer', text: shortLabel(sx.label) }) : shortLabel(sx.label)];
        })) : null);
    }
    var pct = Math.round(done.length / V.items.length * 100);
    var barFill = h('i'); barFill.style.width = pct + '%'; // CSP 不允许内联 style 属性，用 CSSOM 设置
    return h('section', { class: 'vf' },
      h('div', { class: 'vf-head' },
        h('h2', null, h('span', { class: 'brush', text: '核实进度' }), h('small', { text: V.by + ' · ' + V.date })),
        h('div', { class: 'vf-bar', role: 'img', 'aria-label': '已复核完成 ' + done.length + ' 项，仍待线下核对 ' + todo.length + ' 项' }, barFill),
        h('p', { class: 'vf-num' }, h('b', { text: done.length }), ' / ' + V.items.length + ' 项已完成复核（' + pct + '%）'),
        h('p', { class: 'muted', text: V.note })),
      h('div', { class: 'vf-cols' },
        h('div', { class: 'vf-col done' }, h('h3', null, h('span', { class: 'seal-sm s-checked', text: '已核' }), '组员已复核确认 · ' + done.length + ' 项', h('small', { text: '均附一手依据' })), h('ol', null, done.map(item))),
        h('div', { class: 'vf-col todo' }, h('h3', null, h('span', { class: 'seal-sm s-pending', text: '待考' }), '仍待线下核对 · ' + todo.length + ' 项'), h('ol', null, todo.map(item)))));
  }

  var KSTAT = { done: '查清了', part: '查到一部分', open: '还没定' };
  function srcList(keys) {
    return (keys || []).map(function (k, i) {
      var x = D.sources[k]; if (!x) return null;
      return [i ? '；' : '', x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer', text: shortLabel(x.label) }) : shortLabel(x.label)];
    });
  }
  function renderUnknowns(focus) {
    var K = D.keyQs, later = collectUnknowns(), T = D.unkTrail, filter = 'all';
    function cnt(st) { return K.filter(function (k) { return k.status === st; }).length; }
    var list = h('ol', { class: 'kqs' }), bar = h('div', { class: 'seg', role: 'group', 'aria-label': '按进度筛选' });
    function draw() {
      clear(list); clear(bar);
      [['all', '全部', K.length], ['open', KSTAT.open, cnt('open')], ['part', KSTAT.part, cnt('part')], ['done', KSTAT.done, cnt('done')]].forEach(function (f) {
        bar.appendChild(h('button', { type: 'button', 'aria-pressed': String(filter === f[0]), onclick: function () { filter = f[0]; draw(); } }, f[1] + ' ', h('b', { text: f[2] })));
      });
      K.filter(function (k) { return filter === 'all' || k.status === filter; }).forEach(function (k) {
        list.appendChild(h('li', { class: 'kq ks-' + k.status, id: k.id },
          h('div', { class: 'kq-q' }, h('span', { class: 'chip ks-' + k.status, text: KSTAT[k.status] }), h('h3', { text: k.q }), h('p', { class: 'muted', text: '为什么要紧：' + k.why })),
          h('dl', null, h('div', null, h('dt', { text: '查到的' }), h('dd', { text: k.found })), h('div', null, h('dt', { text: '还差的' }), h('dd', { text: k.left })), k.who ? h('div', { class: 'kq-who' }, h('dt', { text: '下一步' }), h('dd', null, k.who, k.go ? [' ', h('a', { href: '#' + k.go[0], text: k.go[1] + ' →' })] : null)) : null),
          h('p', { class: 'kq-src' }, '依据：', srcList(k.src), h('span', { class: 'kq-cards' }, k.nodes.map(function (id) { return h('a', { href: '#n-' + id, class: 'cite map-' + byId[id].map, text: shortName(byId[id]) }); })))));
      });
    }
    draw();
    var LAB = { learned: '写进卡片', tested: '实测过', later: '先放一放', gone: '不再问', team: '组员自定' };
    var isKey = function (t) { return /^k-/.test(t.cat); }, nKey = T.filter(isKey).length;
    if (focus) setTimeout(function () { var el = document.getElementById(focus); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('is-focus'); setTimeout(function () { el.classList.remove('is-focus'); }, 2400); } }, 0);
    return h('div', { class: 'wrap' },
      pageHead('存疑', '还没弄清的事', '先查要紧的',
        '早先攒了 ' + T.length + ' 个问题。答案会影响“机器能不能听懂杭州话”这个结论，或者决定我们能不能自己录音、训练的，算要紧，先查这些。'),
      h('section', { class: 'triage', 'aria-label': '分拣结果' },
        [[K.length, '个要紧的', cnt('done') + ' 个查清，' + (cnt('part') + cnt('open')) + ' 个还差一步'], [later.length, '个先放一放', '不影响结论，以后慢慢查'], [T.filter(function (t) { return t.cat === 'learned' || t.cat === 'tested'; }).length, '个已经有答案', '写进了对应的卡片']].map(function (x) {
          return h('div', null, h('b', { text: x[0] }), h('span', { text: x[1] }), h('small', { text: x[2] }));
        })),
      h('section', { class: 'section' },
        h('div', { class: 'section-head' }, h('h2', null, h('span', { class: 'brush', text: '要紧' }), h('small', { text: '2026-12-23 由 AI 助手联网核实，组员还没有复核' })), bar), list),
      h('details', { class: 'sheet fold' }, h('summary', { text: '先放一放的 ' + later.length + ' 个问题' }), h('p', { class: 'muted', text: '知道了更好，不知道也不影响结论。' }),
        h('ul', { class: 'unk-list' }, later.map(function (x) {
          return h('li', null, h('span', { text: x.t }), h('button', { type: 'button', text: shortName(x.n) + ' →', title: x.n.title, onclick: function (e) { openerEl = e.currentTarget; go('n-' + x.n.id); } }));
        }))),
      h('details', { class: 'sheet fold' }, h('summary', { text: '最早的 ' + T.length + ' 个问题，后来都去了哪里' }),
        h('p', { class: 'muted', text: nKey + ' 个并进了上面的要紧问题；另有 1 个要紧问题（“小孩儿”还是“小伢儿”）是实测以后新发现的。' }),
        h('div', { class: 'tw' }, h('table', { class: 'imp-t trail' }, h('tbody', null, T.map(function (t) {
          var k = isKey(t) ? K.filter(function (x) { return x.id === t.cat; })[0] : null;
          return h('tr', null, h('td', { class: 'mono', text: t.n }), h('td', null, t.node && byId[t.node] ? h('a', { href: '#n-' + t.node, text: t.q }) : t.q),
            h('td', null, h('span', { class: 'chip' + (k ? ' ks-' + k.status : ''), text: k ? '要紧' : LAB[t.cat] })), h('td', null, k ? h('a', { href: '#' + k.id, text: KSTAT[k.status] }) : t.to));
        }))))),
      h('details', { class: 'sheet fold' }, h('summary', { text: '组员第一轮核实的 ' + D.verification.items.length + ' 项（' + D.verification.date + '）' }), verificationBlock()));
  }

  /* ---------- 释名：术语词典 ---------- */
  function renderGlossary(focusId) {
    var used = {};
    D.nodes.forEach(function (n) { (n.terms || []).forEach(function (t) { (used[t] = used[t] || []).push(n); }); });
    var input = h('input', { type: 'search', id: 'glQ', placeholder: '查一个词，例如：微调、字错误率', 'aria-label': '查找术语' });
    var count = h('span', { class: 'muted', 'aria-live': 'polite' });
    var topics = (D.glossaryTopics || []).map(function (tp, i) {
      var items = D.glossary.filter(function (g) { return g.topic === tp.id; });
      return h('section', { class: 'gl-group', dataset: { topic: tp.id } },
        h('header', { class: 'cat-head' }, h('span', { class: 'cat-num', 'aria-hidden': 'true', text: CN_NUM[i] }),
          h('div', { class: 'cat-title' }, h('h2', null, h('span', { class: 'brush', text: tp.name }), h('small', { text: items.length + ' 词' })))),
        h('dl', { class: 'gl-list' }, items.map(function (g) {
          var cards = used[g.id] || [];
          return h('div', { class: 'gl-item', id: g.id, dataset: { q: (g.term + g.plain + g.analogy).toLowerCase() } },
            h('dt', { text: g.term }),
            h('dd', null,
              h('p', { class: 'gl-plain', text: g.plain }),
              h('p', { class: 'gl-analogy' }, h('span', { class: 'gl-tag', text: '打个比方' }), g.analogy),
              cards.length ? h('p', { class: 'gl-cards' }, h('span', { class: 'muted', text: '出现在：' }), cards.map(function (n) {
                return h('a', { href: '#n-' + n.id, class: 'cite map-' + n.map, text: n.title.length > 16 ? n.title.slice(0, 15) + '…' : n.title, title: n.title });
              })) : null));
        })));
    });
    function filter() {
      var q = input.value.trim().toLowerCase(), shown = 0;
      document.querySelectorAll('.gl-item').forEach(function (el) { var ok = !q || el.dataset.q.indexOf(q) >= 0; el.hidden = !ok; if (ok) shown++; });
      document.querySelectorAll('.gl-group').forEach(function (g) { g.hidden = !g.querySelector('.gl-item:not([hidden])'); });
      count.textContent = q ? '找到 ' + shown + ' 个词' : '';
    }
    input.addEventListener('input', filter);
    if (focusId) setTimeout(function () {
      var el = document.getElementById(focusId);
      if (el) { el.classList.add('is-focus'); el.scrollIntoView({ block: 'center' }); setTimeout(function () { el.classList.remove('is-focus'); }, 2400); }
    }, 0);
    return h('div', { class: 'wrap' },
      pageHead('释名', '术语词典 · 术语的通俗解释', '“释名”是东汉刘熙解释词语来历的书',
        '全站卡片里用到的 ' + D.glossary.length + ' 个术语，按主题分成 ' + topics.length + ' 组，每组由浅到深。每个词有一句解释、一个比方，以及它出现在哪些卡片里。'),
      h('div', { class: 'gl-search' }, input, count),
      h('div', { class: 'gl-wrap' }, topics));
  }

  /* ---------- 互评导览 ---------- */
  function renderReview() {
    return h('div', { class: 'wrap' },
      pageHead('观画', '互评导览', '对应作业要求第十一节“同学互评”',
        '请先独立浏览，尝试完成下面三项任务，再用自己的话复述看懂的内容，并指出具体卡点。反馈请具体到卡片、关系、例子或来源，写成一则“题跋”。'),
      h('section', { class: 'tasks' }, D.review.tasks.map(function (t, i) {
        var n = byId[t.start];
        return h('div', null, h('span', { class: 'q-seal', text: CN_NUM[i] }), h('h3', { text: t.t }),
          h('button', { type: 'button', class: 'btn', text: '从“' + n.title + '”开始', onclick: function () { go('n-' + n.id); } }));
      })),
      h('section', { class: 'section' },
        h('h2', null, h('span', { class: 'brush', text: '七观' }), h('small', { text: '按评价维度提反馈' })),
        h('ul', { class: 'dims' }, D.review.dims.map(function (d) {
          return h('li', null, h('b', { text: d.name }), h('span', { text: d.q }),
            h('button', { type: 'button', class: 'btn', text: '按此维度反馈', onclick: function () { pendingPrefill = { dim: d.id }; go('feedback'); } }));
        }))));
  }

  /* ---------- 侧边目录（抽屉）：可打开、可收起；宽屏可固定在左侧 ---------- */
  var drawer = $('drawer'), drawerScrim = $('drawerScrim'), drawerBtn = $('drawerBtn'), tabMore = $('tabMore');
  var drawerOpener = null;
  var wide = window.matchMedia ? window.matchMedia('(min-width: 1280px)') : { matches: false, addEventListener: function () {} };
  function isPinned() { return document.body.classList.contains('drawer-pinned') && wide.matches; }
  function buildDrawer() {
    clear(drawer);
    function link(route, cls, b, small) {
      return h('a', { href: '#' + route, dataset: { route: route }, class: 'dr-link ' + (cls || '') }, h('b', { text: b }), h('small', { text: small }));
    }
    var pin = h('button', { type: 'button', class: 'dr-pin', 'aria-pressed': String(document.body.classList.contains('drawer-pinned')), title: '宽屏时把目录固定在左侧', onclick: function () {
      var on = !document.body.classList.contains('drawer-pinned');
      document.body.classList.toggle('drawer-pinned', on);
      pin.setAttribute('aria-pressed', String(on));
      store('lm-drawer-pin', on ? '1' : '0');
      if (on && wide.matches) { drawerScrim.hidden = true; document.body.style.overflow = ''; }
      if (!on) closeDrawer();
    } }, '固定');
    drawer.appendChild(h('div', { class: 'dr-head' },
      h('span', { class: 'brush dr-title', text: '目录' }),
      h('span', { class: 'grow' }), pin,
      h('button', { type: 'button', class: 'dr-close', 'aria-label': '收起目录', onclick: function () { closeDrawer(); } }, '收起 ✕')));
    drawer.appendChild(h('div', { class: 'dr-body' },
      h('section', { class: 'dr-group' }, h('h2', { text: '总览' }), link('home', '', '卷首', '首页'), link('atlas', '', '舆图', '三张地图合为一幅')),
      h('section', { class: 'dr-group' }, h('h2', { text: '动手试' }), link('listen', '', '试音', '杭州话、上海话、苏州话'), link('compare', '', '对照', '同一段录音，几个模型并排')),
      h('section', { class: 'dr-group' }, h('h2', { text: '三张地图' }), MAP_KEYS.map(function (k) {
        var m = D.maps[k];
        return h('div', { class: 'dr-map dr-' + k },
          link(k, 'm-' + k, MAP_GLYPH[k] + ' · ' + m.name, MAP_POETIC[k] + ' · ' + D.nodes.filter(function (n) { return n.map === k; }).length + ' 张'),
          h('ul', null, m.categories.map(function (c, i) {
            var cnt = D.nodes.filter(function (n) { return n.map === k && n.cat === c.id; }).length;
            if (!cnt) return null;
            return h('li', null, h('a', { href: '#' + k, class: 'dr-cat', onclick: function (e) {
              e.preventDefault(); mapFilter[k] = c.id;
              if (current.route === k) render(k); else go(k);
            } }, h('span', { class: 'dr-num', text: CN_NUM[i] }), c.name, h('small', { text: cnt })));
          })));
      })),
      h('section', { class: 'dr-group' }, h('h2', { text: '读与问' }), link('glossary', '', '释名', '术语词典'), link('ask', '', '问津', '问地图（AI）')),
      h('section', { class: 'dr-group' }, h('h2', { text: '修订与交流' }), link('unknowns', '', '存疑', '还没弄清的事'), link('updates', '', '修志', '更新记录'), link('feedback', '', '题跋', '反馈与建议'), link('review', '', '观画', '互评导览'))));
    drawer.appendChild(h('p', { class: 'dr-foot muted', text: D.meta.siteName + ' · ' + D.meta.version }));
  }
  function openDrawer(opener) {
    if (!drawer.hidden && !isPinned()) return;
    drawerOpener = opener || document.activeElement;
    drawer.hidden = false;
    if (!isPinned()) { drawerScrim.hidden = false; document.body.style.overflow = 'hidden'; }
    [drawerBtn, tabMore].forEach(function (b) { if (b) b.setAttribute('aria-expanded', 'true'); });
    var first = drawer.querySelector('a[aria-current="page"]') || drawer.querySelector('a');
    if (first) first.focus();
  }
  function closeDrawer(fromRoute) {
    if (isPinned()) return;
    if (drawer.hidden) return;
    drawer.hidden = true; drawerScrim.hidden = true;
    if (panel.hidden) document.body.style.overflow = '';
    [drawerBtn, tabMore].forEach(function (b) { if (b) b.setAttribute('aria-expanded', 'false'); });
    if (!fromRoute && drawerOpener && document.body.contains(drawerOpener)) drawerOpener.focus();
    drawerOpener = null;
  }
  function syncPinned() {
    if (isPinned()) { drawer.hidden = false; drawerScrim.hidden = true; }
    else if (!drawer.hidden && drawerScrim.hidden) { drawer.hidden = true; }
  }
  drawerBtn.addEventListener('click', function () {
    if (isPinned()) { document.body.classList.remove('drawer-pinned'); store('lm-drawer-pin', '0'); buildDrawer(); drawer.hidden = true; drawerBtn.setAttribute('aria-expanded', 'false'); return; }
    if (drawer.hidden) openDrawer(drawerBtn); else closeDrawer();
  });
  if (tabMore) tabMore.addEventListener('click', function () { if (drawer.hidden) openDrawer(tabMore); else closeDrawer(); });
  drawerScrim.addEventListener('click', function () { closeDrawer(); });
  document.addEventListener('keydown', function (e) {
    if (drawer.hidden || isPinned()) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    if (e.key === 'Tab') {
      var f = drawer.querySelectorAll('button, a[href]');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  wide.addEventListener('change', syncPinned);
  if (store('lm-drawer-pin') === '1') document.body.classList.add('drawer-pinned');
  buildDrawer();
  syncPinned();

  /* 阅读进度：页面顶端一条朱线随滚动伸长 */
  (function () {
    var bar = $('progress'), ticking = false;
    if (!bar) return;
    function upd() {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ')';
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  })();

  /* ---------- 全站搜索 ---------- */
  var PAGES = [['listen', '试音', '杭州话、上海话、苏州话语音测试 录音 识别'], ['compare', '对照面板', '同一段录音几个模型并排 微调前后 Whisper'], ['atlas', '舆图', '三张地图合为一幅 主线 墨线 朱线'], ['unknowns', '存疑', '还没弄清的事 核实'], ['ask', '问津', '问地图 AI 提问'], ['updates', '修志', '更新记录 版本'], ['feedback', '题跋', '反馈与建议'], ['glossary', '释名', '术语词典'], ['review', '观画', '互评导览']];
  function findAll(q) {
    var ws = q.toLowerCase().split(/\s+/).filter(Boolean), out = [];
    if (!ws.length) return out;
    function put(kind, map, hash, title, sub, body) {
      var t = title.toLowerCase(), s = (sub || '').toLowerCase(), b = (body || '').toLowerCase(), score = 0;
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i], v = t === w ? 12 : t.indexOf(w) >= 0 ? 8 : s.indexOf(w) >= 0 ? 4 : b.indexOf(w) >= 0 ? 1 : 0;
        if (!v) return; score += v;
      }
      out.push({ kind: kind, map: map, hash: hash, title: title, sub: sub, score: score });
    }
    PAGES.forEach(function (p) { put('页面', '', p[0], p[1], p[2].split(' ')[0], p[2]); });
    D.nodes.forEach(function (n) {
      put(MAP_GLYPH[n.map], n.map, 'n-' + n.id, n.title, n.oneLine, [n.what, n.why].concat(n.understanding || [], (n.facts || []).map(function (f) { return f.t; }), (n.learned || []).map(function (f) { return f.t; })).join(' '));
    });
    D.glossary.forEach(function (g) { put('词', '', g.id, g.term, g.plain, g.analogy); });
    D.keyQs.forEach(function (k) { put('疑', '', k.id, k.q, k.found, k.left); });
    return out.sort(function (a, b) { return b.score - a.score; }).slice(0, 14);
  }
  var finder = null;
  function openFind() {
    if (finder) return;
    var input = h('input', { type: 'search', id: 'findQ', placeholder: '搜卡片、术语、问题，例如：微调、声纹、讯飞', 'aria-label': '搜索全站', autocomplete: 'off' });
    var res = h('ul', { class: 'find-res' }), tip = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' }), at = -1;
    function close() { if (finder) finder.close(); }
    function mark(i) {
      var as = res.querySelectorAll('a'); if (!as.length) return;
      at = (i + as.length) % as.length;
      as.forEach(function (a, j) { a.classList.toggle('sel', j === at); }); as[at].scrollIntoView({ block: 'nearest' });
    }
    input.addEventListener('input', function () {
      var q = input.value.trim(), r = findAll(q); clear(res); at = -1;
      r.forEach(function (x) { res.appendChild(h('li', null, h('a', { href: '#' + x.hash, class: x.map ? 'm-' + x.map : '', onclick: close }, h('i', { class: 'brush', 'aria-hidden': 'true', text: x.kind === '页面' ? '页' : x.kind }), h('b', { text: x.title }), h('small', { text: x.sub })))); });
      tip.textContent = q ? (r.length ? '' : '没有找到，换个说法试试。') : '';
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); }
      else if (e.key === 'Enter' && !e.isComposing) { var a = res.querySelector('a.sel') || res.querySelector('a'); if (a) { e.preventDefault(); a.click(); } }
    });
    finder = h('dialog', { class: 'find', 'aria-label': '搜索全站' }, h('div', { class: 'find-top' }, h('span', { class: 'brush', 'aria-hidden': 'true', text: '寻' }), input, h('button', { type: 'button', class: 'btn-ghost', text: '关闭', onclick: close })), res, tip);
    finder.addEventListener('close', function () { finder.remove(); finder = null; });
    finder.addEventListener('click', function (e) { if (e.target === finder) close(); });
    document.body.appendChild(finder); finder.showModal(); input.focus();
  }
  $('findBtn').addEventListener('click', openFind);
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openFind(); }
  });
  var themeBtn = $('themeBtn');
  function syncTheme() { var d = window.LiveMapTheme.isDark(); themeBtn.firstChild.textContent = d ? '日' : '夜'; themeBtn.setAttribute('aria-label', d ? '换成日间' : '换成夜间'); themeBtn.title = d ? '换成日间' : '换成夜间'; }
  themeBtn.addEventListener('click', function () { window.LiveMapTheme.toggle(); syncTheme(); });
  syncTheme();

  /* ---------- 启动 ---------- */
  $('ver').textContent = D.meta.version;
  $('footGroup').textContent = D.meta.group;
  var bar = $('draftBar');
  if (D.meta.draftNotice) bar.appendChild(h('div', { class: 'draft-inner', text: D.meta.draftNotice }));
  else bar.hidden = true;

  window.addEventListener('hashchange', onRoute);
  // 反馈数据变化时，刷新依赖它的界面（首页计数、卡片角标、详情面板）
  listeners = [];
  var baseListener = function () {
    if (current.route === 'home') render('home', { keepScroll: true });
    if (MAP_KEYS.indexOf(current.route) >= 0) {
      document.querySelectorAll('.card').forEach(function (card) {
        var id = card.dataset.id, c = openCount(id), foot = card.querySelector('.card-foot'), badge = foot.querySelector('.chip.fb');
        if (badge) badge.remove();
        if (c) foot.insertBefore(h('span', { class: 'chip fb', text: c + ' 条待回应反馈' }), foot.querySelector('.open'));
      });
    }
    var typing = panel.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (!panel.hidden && stack.length && !typing) {
      var top = panelBody.scrollTop;
      fillPanel(byId[stack[stack.length - 1]]);
      panelBody.scrollTop = top;
    }
  };
  var origFbChanged = fbChanged;
  fbChanged = function () {
    baseListener();
    if (current.route === 'feedback') origFbChanged();
  };
  onRoute();
  Backend.init();
  if (Backend.name === 'server' || Backend.name === 'custom') {
    // 进入反馈页时刷新一次，保证看到其他设备的新反馈
    window.addEventListener('hashchange', function () { if (parseHash().route === 'feedback') Backend.refresh(); });
  }
})();
