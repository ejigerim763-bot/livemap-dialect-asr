(function () {
  'use strict';
  var D = window.MAP_DATA;
  var byId = {};
  D.nodes.forEach(function (n) { byId[n.id] = n; });
  var STATUSES = ['待处理', '处理中', '已处理'];
  var token = '';
  try { token = sessionStorage.getItem('adminToken') || ''; } catch (e) { token = ''; }

  function $(id) { return document.getElementById(id); }
  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null) return;
      if (k === 'text') el.textContent = v; else if (k === 'class') el.className = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v); else el.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return el;
  }
  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: Object.assign({ Authorization: 'Bearer ' + token }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (r.status === 401) throw Object.assign(new Error('令牌不正确或服务器未启用管理功能。'), { auth: true });
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status)); return j; });
    });
  }
  function show(el, text, cls) { el.textContent = ''; el.appendChild(h('p', { class: 'notice ' + (cls || ''), text: text })); }

  function load() {
    var list = $('list');
    list.textContent = '';
    list.appendChild(h('li', { class: 'muted', text: '加载中…' }));
    return api('GET', 'api/admin/feedback').then(function (j) {
      $('login').hidden = true; $('board').hidden = false;
      list.textContent = '';
      if (!j.items.length) list.appendChild(h('li', { class: 'muted', text: '暂无反馈。' }));
      j.items.forEach(function (x) { list.appendChild(item(x)); });
    }).catch(function (e) {
      if (e.auth) { logout(); show($('loginMsg'), e.message, 'bad'); }
      else { list.textContent = ''; show($('msg'), '加载失败：' + e.message, 'bad'); }
    });
  }

  function item(x) {
    var n = x.target.node && byId[x.target.node];
    var st = h('select', { 'aria-label': '状态' }); STATUSES.forEach(function (s) { st.appendChild(h('option', { value: s, text: s })); }); st.value = x.status;
    var rp = h('textarea', { 'aria-label': '小组回复', rows: '3', placeholder: '已修改 / 暂缓处理 / 不采纳，并写明理由' }); rp.value = x.reply || '';
    var vv = h('input', { 'aria-label': '对应版本', placeholder: '例如 v0.2' }); vv.value = x.version || '';
    var m = h('span', { class: 'muted' });
    var save = h('button', { class: 'btn btn-primary', type: 'button', text: '保存', onclick: function () {
      save.disabled = true; m.textContent = '保存中…';
      api('PATCH', 'api/admin/feedback/' + encodeURIComponent(x.id), { status: st.value, reply: rp.value, version: vv.value })
        .then(function () { m.textContent = '已保存，访客刷新后可见。'; })
        .catch(function (e) { m.textContent = '保存失败：' + e.message; })
        .finally(function () { save.disabled = false; });
    } });
    var armed = false;
    var del = h('button', { class: 'btn', type: 'button', text: '删除（仅限测试数据）', onclick: function () {
      if (!armed) { armed = true; del.textContent = '再点一次确认删除 ' + x.id; setTimeout(function () { armed = false; del.textContent = '删除（仅限测试数据）'; }, 4000); return; }
      api('DELETE', 'api/admin/feedback/' + encodeURIComponent(x.id)).then(function () { li.remove(); }).catch(function (e) { m.textContent = '删除失败：' + e.message; });
    } });
    var li = h('li', { class: 'fb-item' },
      h('header', null, h('span', { class: 'mono', text: x.id }), h('span', { class: 'chip', text: x.type }),
        h('span', { text: n ? D.maps[n.map].name + ' · ' + n.title : (D.maps[x.target.map] ? D.maps[x.target.map].name : '全站') }),
        h('span', { class: 'muted', text: new Date(x.createdAt).toLocaleString() + ' · ' + (x.nickname || '匿名') + ' · 来源指纹 ' + x.ipHash })),
      h('p', { class: 'content', text: x.content }),
      x.link ? h('p', { class: 'muted', text: '参考：' + x.link }) : null,
      h('div', { class: 'admin-row' }, h('div', { class: 'row2' }, st, vv), rp, h('div', null, save, ' ', del, ' ', m)));
    return li;
  }

  function logout() {
    token = '';
    try { sessionStorage.removeItem('adminToken'); } catch (e) { /* 忽略 */ }
    $('board').hidden = true; $('login').hidden = false;
  }

  $('enter').addEventListener('click', function () {
    token = $('token').value.trim();
    if (!token) { show($('loginMsg'), '请输入令牌。', 'bad'); return; }
    try { sessionStorage.setItem('adminToken', token); } catch (e) { /* 忽略 */ }
    $('token').value = '';
    load();
  });
  $('token').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('enter').click(); });
  $('reload').addEventListener('click', load);
  $('logout').addEventListener('click', logout);
  $('csv').addEventListener('click', function () {
    fetch('api/admin/export.csv', { headers: { Authorization: 'Bearer ' + token } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.blob();
    }).then(function (b) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(b);
      a.download = 'feedback-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }).catch(function (e) { show($('msg'), '导出失败：' + e.message, 'bad'); });
  });
  if (token) load();
})();
