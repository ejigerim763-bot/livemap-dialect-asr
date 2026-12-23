/* 试音页（杭州话、上海话、苏州话语音测试）与对照面板。由 app.js 传入公共工具后使用。 */
(function (root) {
  'use strict';
  root.LiveMapLab = function (api) {
    var h = api.h, D = api.D, C = api.C, L = root.LAB_DATA, go = api.go;
    var clipById = {};
    ((D.asrEval && D.asrEval.samples) || []).forEach(function (s) { clipById[s.id] = s; });
    function pct(x) { return (x * 100).toFixed(1) + '%'; }
    function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
    function src(key, text) {
      var s = D.sources[key];
      return s ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: text || '出处 ↗' }) : null;
    }
    function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

    /* 逐字对照：写对的字用正常墨色，写错的标朱色，漏掉的画框 */
    function diffLine(ref, hyp) {
      var r = C.cer(ref, hyp);
      return h('p', { class: 'dl', 'aria-label': '模型写的：' + hyp }, r.ops.map(function (o) {
        if (o.op === 'C') return h('span', { text: o.hyp });
        if (o.op === 'D') return h('del', { text: o.ref, title: '漏了“' + o.ref + '”' });
        return h('mark', { text: o.hyp, title: o.op === 'S' ? '参考答案是“' + o.ref + '”' : '多写的字' });
      }));
    }
    function bar(v, cls) {
      var i = h('i', { class: cls || '' });
      i.style.width = Math.min(100, v * 100) + '%';
      return h('span', { class: 'cbar' + (v > 1 ? ' over' : ''), 'aria-hidden': 'true' }, i);
    }
    function head(tab) {
      return h('nav', { class: 'lab-switch mode-switch', 'aria-label': '试音与对照' },
        [['listen', '试音'], ['compare', '对照面板']].map(function (t) {
          return h('a', { href: '#' + t[0], 'aria-current': tab === t[0] ? 'page' : null, text: t[1] });
        }));
    }

    /* ---------- 对照面板 ---------- */
    function outputOf(clip, id) {
      if (id === 'base') return clip.baseOut;
      if (id === 'small') return clip.smallOut;
      return (L.outputs[clip.id] || {})[id];
    }
    var imported = [];
    try { imported = JSON.parse(store('lm-import') || '[]'); if (!Array.isArray(imported)) imported = []; } catch (e) { imported = []; }
    function saveImported() { store('lm-import', JSON.stringify(imported)); }
    function merge(rows) { // 同一个模型、同一段录音只留最新的一次
      imported = imported.filter(function (o) { return !rows.some(function (n) { return n.model === o.model && n.clip === o.clip && n.ref === o.ref; }); });
      var seen = {};
      rows.forEach(function (r) { var k = [r.model, r.clip, r.ref].join('|'); if (!seen[k]) { seen[k] = 1; imported.push(r); } });
      saveImported();
    }

    function samePanel() {
      var ids = Object.keys(clipById), cur = ids[0], ref = 'refWu';
      var tabs = h('div', { class: 'seg', role: 'group', 'aria-label': '选一段录音' });
      var refs = h('div', { class: 'seg small', role: 'group', 'aria-label': '参考答案的写法' });
      var audio = h('audio', { controls: true, preload: 'none' });
      var list = h('ol', { class: 'cmp' }), refLine = h('p', { class: 'cmp-ref' }), note = h('p', { class: 'cmp-note' });
      function draw(first) {
        var c = clipById[cur], refText = c[ref];
        clear(tabs); clear(refs); clear(list); clear(refLine);
        ids.forEach(function (id) {
          var name = id === 'hz-family' ? '杭州话' : id === 'suzhou-wiki' ? '苏州话' : id === 'wu-podcast' ? '上海话 · 播客' : '上海话 · 访谈';
          tabs.appendChild(h('button', { type: 'button', 'aria-pressed': String(id === cur), text: name, onclick: function () { cur = id; draw(); } }));
        });
        if (c.refWu !== c.refZh) [['refWu', '按方言写法评'], ['refZh', '按普通话意思评']].forEach(function (r) {
          refs.appendChild(h('button', { type: 'button', 'aria-pressed': String(r[0] === ref), text: r[1], onclick: function () { ref = r[0]; draw(); } }));
        }); else ref = 'refWu';
        refText = c[ref];
        if (first !== true || !audio.getAttribute('src')) audio.src = c.src;
        refLine.appendChild(h('span', { text: '参考答案' })); refLine.appendChild(h('b', { text: refText }));
        note.textContent = L.clipNotes[cur];
        var rows = L.models.map(function (m) { return { m: m, out: outputOf(c, m.id) }; }).filter(function (r) { return r.out; });
        imported.filter(function (r) { return r.clip === cur; }).forEach(function (r) { rows.push({ m: { name: r.model, size: '导入', by: '从表格导入，只存在这个浏览器里', wu: true, imp: true }, out: r.out }); });
        rows.forEach(function (r) {
          var v = C.cer(refText, r.out);
          list.appendChild(h('li', { class: (r.m.wu ? 'wu' : '') + (r.m.imp ? ' imp' : ''), title: r.m.by },
            h('div', { class: 'cmp-m' }, h('b', { text: r.m.name }), h('small', { text: r.m.size })),
            diffLine(refText, r.out),
            h('div', { class: 'cmp-v' }, bar(v.cer), h('b', { text: pct(v.cer) }), h('small', { text: v.n + ' 字错 ' + (v.S + v.D + v.I) }))));
        });
      }
      draw(true);
      return h('section', { class: 'sheet', id: 'cmpSame' },
        h('h2', null, h('span', { class: 'brush', text: '同一段录音' }), h('small', { text: L.models.length + ' 个模型各写了什么' })),
        tabs, audio, h('div', { class: 'cmp-top' }, refLine, refs), list,
        h('p', { class: 'cmp-key' }, h('span', null, h('i', { class: 'k-no' }), '没有标明学过吴语'), h('span', null, h('i', { class: 'k-wu' }), '用吴语数据训练过'), h('span', null, h('mark', { text: '字' }), '写错或多写'), h('span', null, h('del', { text: '字' }), '漏掉')),
        note,
        h('details', { class: 'cmp-how' }, h('summary', { text: '这些结果是谁、怎么跑出来的' }),
          h('ul', null,
            h('li', { text: 'Whisper-base 和 small：组员在自己电脑上用 faster-whisper 跑的，2026-11-30。' }),
            h('li', { text: '其余四个：v0.8 修改时由 AI 助手在云端电脑上用 sherpa-onnx（INT8）补跑，2026-12-23，组员还没有复跑。' }),
            h('li', { text: '两套软件的解码设置不同，Whisper 几个尺寸之间差一两个字，不能说明谁更好。' }),
            h('li', { text: '吴语模型和 Whisper 结构不同，这里不是微调前后的对比；同一结构的前后对比在下面一节。' }))));
    }

    function pairPanel() {
      return h('section', { class: 'sheet', id: 'cmpPair' },
        h('h2', null, h('span', { class: 'brush', text: '训练前后' }), h('small', { text: '同一个 Whisper-medium，喂了方言数据以后' })),
        h('div', { class: 'pairs' }, L.pairs.map(function (p) {
          return h('article', { class: 'pair' },
            h('h3', { text: p.title }), h('p', { class: 'muted' }, p.who + '。', src(p.src)),
            p.rows.map(function (r) {
              return h('div', { class: 'pr' }, h('b', { text: r.name }), h('ul', null, r.v.map(function (v, i) {
                return h('li', { class: i ? 'aft' + i : 'bef', title: p.stages[i] + '：字错误率 ' + v + '%' }, h('small', { text: p.stages[i] }), bar(v / 100), h('span', { text: v + '%' }));
              })));
            }),
            p.sample ? h('div', { class: 'pr-s' }, h('p', null, h('small', { text: '参考' }), h('b', { text: p.sample.ref })), p.sample.outs.map(function (o, i) {
              return h('div', null, h('small', { text: ['原版', '第一版', '第二版'][i] }), diffLine(p.sample.ref, o));
            })) : null,
            h('p', { class: 'cmp-note', text: p.note }));
        })));
    }

    /* 导入：以后组员训练出自己的模型，把结果表格放进来就能和上面并排看 */
    function parseTable(text) {
      text = text.replace(/^﻿/, '').trim();
      if (/^[\[{]/.test(text)) { var j = JSON.parse(text); return Array.isArray(j) ? j : (j.rows || []); }
      var rows = [], row = [], cell = '', q = false;
      for (var i = 0; i < text.length; i++) {
        var c = text[i];
        if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
        else if (c === '"') q = true;
        else if (c === ',' || c === '\t') { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
        else cell += c;
      }
      row.push(cell.replace(/\r$/, '')); rows.push(row);
      var hd = rows.shift().map(function (x) { return x.trim().toLowerCase(); });
      return rows.map(function (r) { var o = {}; hd.forEach(function (k, n) { o[k] = r[n] || ''; }); return o; });
    }
    function clean(list) {
      Object.keys(list).forEach(function (k) { ['model', 'clip', 'ref', 'out'].forEach(function (f) { list[k][f] = String(list[k][f] == null ? '' : list[k][f]).replace(/^'(?=[=+\-@\t\r])/, ''); }); }); // 去掉导出表格时加的保护引号
      return list.map(function (r) {
        var o = { model: String(r.model || '').trim().slice(0, 40), clip: String(r.clip || '').trim().slice(0, 60), ref: String(r.ref || '').trim().slice(0, 300), out: String(r.out || '').trim().slice(0, 400) };
        if (!o.ref && clipById[o.clip]) o.ref = clipById[o.clip].refWu;
        return o;
      }).filter(function (r) { return r.model && r.out && r.ref; }).slice(0, 500);
    }
    function importPanel(redraw) {
      var msg = h('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
      var box = h('textarea', { id: 'impText', rows: '4', placeholder: 'model,clip,ref,out\n我们的模型,hz-family,,我家里有两个大人和一个小孩儿' });
      var file = h('input', { type: 'file', id: 'impFile', accept: '.csv,.tsv,.json,text/csv,application/json', class: 'sr-only' });
      function take(text) {
        var got;
        try { got = clean(parseTable(text)); } catch (e) { msg.textContent = '没有读懂这份表格，请检查表头是不是 model,clip,ref,out。'; return; }
        if (!got.length) { msg.textContent = '没有找到能用的行：每行至少要有模型名、录音编号（或参考答案）和识别结果。'; return; }
        merge(got); redraw('读入 ' + got.length + ' 行。');
      }
      file.addEventListener('change', function () { var f = file.files[0]; if (!f) return; if (f.size > 1e6) { msg.textContent = '表格太大了，请控制在 1 MB 以内。'; return; } f.text().then(take); });
      var by = {};
      imported.forEach(function (r) { var c = C.cer(r.ref, r.out), g = by[r.model] = by[r.model] || { n: 0, e: 0, k: 0 }; g.n += c.n; g.e += c.S + c.D + c.I; g.k++; });
      return h('section', { class: 'sheet', id: 'cmpImport' },
        h('h2', null, h('span', { class: 'brush', text: '自己训练的' }), h('small', { text: '位置留好了，结果还没有' })),
        h('p', null, '本组目前没有训练过自己的 Whisper，所以上面没有我们自己的成绩。训练出来以后，把识别结果按 ', h('code', { text: 'model,clip,ref,out' }), ' 四列存成表格放进来，会自动算字错误率，并排进第一节的对照里。录音编号用 ', h('code', { text: Object.keys(clipById).join(' / ') }), '；换成自己的录音就把参考答案写在 ref 列。'),
        Object.keys(by).length ? h('table', { class: 'imp-t' }, h('thead', null, h('tr', null, ['模型', '录音', '总字数', '字错误率'].map(function (t) { return h('th', { text: t }); }))), h('tbody', null, Object.keys(by).map(function (k) { var g = by[k]; return h('tr', null, h('td', { text: k }), h('td', { text: g.k + ' 段' }), h('td', { text: g.n }), h('td', { text: pct(g.e / g.n) })); }))) : null,
        h('div', { class: 'imp' }, box, h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn', text: '读入上面的文字', onclick: function () { take(box.value); } }),
          file, h('label', { class: 'btn', for: 'impFile', text: '选表格文件' }),
          imported.length ? h('button', { type: 'button', class: 'btn btn-text', text: '清掉导入的', onclick: function () { imported = []; saveImported(); redraw(''); } }) : null), msg),
        h('p', { class: 'muted', text: '导入的内容只存在你这个浏览器里，不会上传。仓库里的 scripts/asr-bench.py 可以直接跑出这种表格。' }));
    }
    function compare() {
      var body = h('div', { class: 'lab-body' });
      function draw(msg) {
        clear(body);
        body.appendChild(samePanel()); body.appendChild(pairPanel()); body.appendChild(importPanel(draw));
        if (typeof msg === 'string' && msg) { body.querySelector('#cmpImport [role=status]').textContent = msg; }
      }
      draw();
      return h('div', { class: 'wrap lab-page' },
        api.pageHead('对照', '实测对照面板', '学过方言和没学过，差多少',
          '苏州话那段，Whisper 全错，学过吴语的模型错一半左右。杭州话那段用词接近普通话，大一点的通用模型也能写对大半，还分不出谁更好。'),
        head('compare'), body);
    }

    /* ---------- 试音 ---------- */
    var engine = null, engineReady = false;
    var log = [];
    try { log = JSON.parse(store('lm-listen-log') || '[]'); if (!Array.isArray(log)) log = []; } catch (e) { log = []; }
    function to16k(buf) {
      var AC = root.AudioContext || root.webkitAudioContext, OC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      if (!AC || !OC) return Promise.reject(new Error('这个浏览器不能处理录音'));
      var ac = new AC();
      return ac.decodeAudioData(buf).then(function (a) {
        ac.close();
        if (a.duration > 30) throw new Error('录音超过 30 秒，请截短一点');
        if (a.duration < 0.3) throw new Error('录音太短，没有听到内容');
        var oc = new OC(1, Math.ceil(a.duration * 16000), 16000), s = oc.createBufferSource();
        s.buffer = a; s.connect(oc.destination); s.start();
        return oc.startRendering();
      }, function () { ac.close(); throw new Error('这个文件不是能读的录音'); }).then(function (r) { return r.getChannelData(0); });
    }
    function wave(cv, pcm) {
      var w = cv.width = cv.clientWidth * 2 || 800, ht = cv.height = 112, x = cv.getContext('2d'), n = Math.floor(w / 6), st = getComputedStyle(cv);
      x.fillStyle = st.color; x.clearRect(0, 0, w, ht);
      var peak = 0.02; for (var k = 0; k < pcm.length; k += 7) peak = Math.max(peak, Math.abs(pcm[k]));
      for (var i = 0; i < n; i++) {
        var a = Math.floor(i * pcm.length / n), b = Math.floor((i + 1) * pcm.length / n), m = 0;
        for (var j = a; j < b; j += 3) m = Math.max(m, Math.abs(pcm[j]));
        var bh = Math.max(3, m / peak * (ht - 8)); x.fillRect(i * 6, (ht - bh) / 2, 3.4, bh);
      }
    }

    function listen() {
      var dia = L.dialects[0], mode = 'clip', clipId = dia.clips[0], sent = L.sentences[0];
      var pcm = null, url = null, rec = null, recTimer = null, busy = false, turn = 0;
      var page = h('div', { class: 'wrap lab-page' });
      var dTabs = h('div', { class: 'dia', role: 'group', 'aria-label': '选方言' });
      var left = h('section', { class: 'sheet try-src', 'aria-label': '选一段声音' }), right = h('section', { class: 'sheet try-out', 'aria-label': '识别结果' });
      var logBox = h('section', { class: 'sheet try-log' });

      function setSound(blobUrl, data) { if (url && url.indexOf('blob:') === 0) URL.revokeObjectURL(url); url = blobUrl; pcm = data; turn++; }
      function refs() {
        if (mode === 'clip') { var c = clipById[clipId]; return { wu: c.refWu, zh: c.refZh }; }
        return { wu: sent[dia.id], zh: sent.zh };
      }
      function pick() {
        clear(dTabs);
        L.dialects.forEach(function (d) {
          dTabs.appendChild(h('button', { type: 'button', 'aria-pressed': String(d === dia), onclick: function () {
            stopRec(true); dia = d; clipId = d.clips[0]; setSound(null, null); draw();
          } }, h('b', { text: d.name }), h('small', { text: d.clips.length + ' 段录音 · ' + L.sentences.length + ' 句可念' })));
        });
      }
      function loadClip() {
        var id = clipId, my = ++turn;
        fetch(clipById[id].src).then(function (r) { if (!r.ok) throw new Error('录音没有读到'); return r.arrayBuffer(); }).then(to16k).then(function (d) {
          if (my !== turn || mode !== 'clip') return; pcm = d; paint();
        }).catch(function (e) { if (my === turn) say(e.message, true); });
      }
      var cv, status, recBtn, runBtn;
      function paint() { if (cv && pcm) wave(cv, pcm); if (runBtn) runBtn.disabled = !pcm || busy; }
      function say(t, bad) { if (status) { status.textContent = t || ''; status.classList.toggle('bad', !!bad); } }

      function drawLeft() {
        clear(left);
        left.appendChild(h('div', { class: 'seg', role: 'group', 'aria-label': '声音从哪来' }, [['clip', '听现成的录音'], ['say', '自己说一句']].map(function (m) {
          return h('button', { type: 'button', 'aria-pressed': String(mode === m[0]), text: m[1], onclick: function () { if (mode === m[0]) return; stopRec(true); mode = m[0]; setSound(null, null); draw(); } });
        })));
        if (mode === 'clip') {
          if (dia.clips.length > 1) left.appendChild(h('div', { class: 'seg small', role: 'group', 'aria-label': '选录音' }, dia.clips.map(function (id, i) {
            return h('button', { type: 'button', 'aria-pressed': String(id === clipId), text: i ? '访谈（有杂音）' : '播客（清楚）', onclick: function () { clipId = id; setSound(null, null); draw(); } });
          })));
          var c = clipById[clipId], s = D.sources[c.sourceKey];
          left.appendChild(h('blockquote', { class: 'say' }, h('p', { lang: 'wuu', text: c.refWu }), c.refWu !== c.refZh ? h('footer', { text: c.refZh }) : null));
          left.appendChild(h('p', { class: 'muted' }, c.duration + ' 秒 · ' + c.license + ' · ', s ? h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer', text: '录音出处 ↗' }) : null));
        } else {
          var sel = h('select', { id: 'sentSel', 'aria-label': '选一句话', onchange: function () { sent = L.sentences[sel.selectedIndex]; setSound(null, null); draw(); } }, L.sentences.map(function (x) { return h('option', { text: x.zh, selected: x === sent }); }));
          left.appendChild(h('div', { class: 'row' }, sel, h('button', { type: 'button', class: 'btn', text: '换一句', onclick: function () { sent = L.sentences[(L.sentences.indexOf(sent) + 1) % L.sentences.length]; setSound(null, null); draw(); } })));
          left.appendChild(h('dl', { class: 'three' }, L.dialects.map(function (d) {
            return h('div', { class: d === dia ? 'on' : '' }, h('dt', { text: d.name }), h('dd', { lang: 'wuu', text: sent[d.id] }));
          }), h('div', null, h('dt', { text: '普通话' }), h('dd', { text: sent.zh }))));
        }
        cv = h('canvas', { class: 'wavebox', 'aria-hidden': 'true' });
        var player = h('audio', { controls: true, preload: 'metadata' });
        if (mode === 'clip') player.src = clipById[clipId].src; else if (url) player.src = url;
        left.appendChild(h('div', { class: 'deck-audio', hidden: mode === 'say' && !url }, cv, player));
        if (mode === 'say') {
          var up = h('input', { type: 'file', accept: 'audio/*', id: 'upAudio', class: 'sr-only', onchange: function () { var f = up.files[0]; if (f) useBlob(f); } });
          recBtn = h('button', { type: 'button', class: 'btn btn-seal rec', onclick: toggleRec }, h('i', { 'aria-hidden': 'true' }), h('span', { text: url ? '重新录' : '开始录音' }));
          left.appendChild(h('div', { class: 'row' }, recBtn, up, h('label', { class: 'btn', for: 'upAudio', text: '选录音文件' })));
          left.appendChild(h('p', { class: 'muted', text: '录音只留在这个网页里，不上传、不保存，关掉就没有了。录别人说话之前，先告诉对方用途，得到同意再录。' }));
        }
        status = h('p', { class: 'try-st', role: 'status', 'aria-live': 'polite' });
        left.appendChild(status);
        requestAnimationFrame(paint);
      }
      function useBlob(b) {
        if (b.size > 25e6) { say('文件太大了，请控制在 25 MB 以内。', true); return; }
        b.arrayBuffer().then(to16k).then(function (d) { setSound(URL.createObjectURL(b), d); draw(); }).catch(function (e) { say(e.message, true); });
      }
      function stopRec(drop) {
        clearInterval(recTimer);
        if (rec) { rec.drop = drop; if (rec.m.state !== 'inactive') rec.m.stop(); rec.s.getTracks().forEach(function (t) { t.stop(); }); rec = null; }
        if (recBtn) { recBtn.classList.remove('on'); recBtn.lastChild.textContent = '开始录音'; }
      }
      function toggleRec() {
        if (rec) { stopRec(false); return; }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !root.MediaRecorder) { say('这里用不了麦克风，可以先用手机录好，再点“选录音文件”。', true); return; }
        say('等浏览器允许使用麦克风……');
        navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, noiseSuppression: true, echoCancellation: false } }).then(function (s) {
          if (!page.isConnected || mode !== 'say') { s.getTracks().forEach(function (t) { t.stop(); }); return; }
          var parts = [], r = { s: s, m: new MediaRecorder(s) }, t0 = Date.now();
          rec = r;
          r.m.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
          r.m.onstop = function () { if (!r.drop && parts.length) useBlob(new Blob(parts, { type: r.m.mimeType })); };
          r.m.start(); recBtn.classList.add('on'); recBtn.lastChild.textContent = '说完了，停';
          recTimer = setInterval(function () {
            var sec = (Date.now() - t0) / 1000;
            if (!page.isConnected) { stopRec(true); return; }
            say('正在录，' + sec.toFixed(0) + ' 秒（最长 20 秒）'); if (sec >= 20) stopRec(false);
          }, 250);
        }, function (e) { say(e && e.name === 'NotAllowedError' ? '没有拿到麦克风权限，可以改用“选录音文件”。' : '没有找到能用的麦克风，可以改用“选录音文件”。', true); });
      }

      function verdict(who, text, ms) {
        var r = refs(), a = C.cer(r.wu, text), b = C.cer(r.zh, text), same = r.wu === r.zh;
        function one(t, ref, v) {
          return h('div', { class: 'vd' }, h('div', { class: 'vd-h' }, h('span', { text: t }), h('b', { text: pct(v.cer) }), h('small', { text: v.n + ' 字错 ' + (v.S + v.D + v.I) })), h('p', { class: 'vd-ref', text: ref }), diffLine(ref, text));
        }
        return h('div', { class: 'vds' },
          h('p', { class: 'vd-out' }, h('small', { text: who + (ms ? '，用了 ' + (ms / 1000).toFixed(1) + ' 秒' : '') }), h('b', { text: text || '（没有写出字来）' })),
          one(same ? '和参考答案比' : '和方言写法比', r.wu, a), same ? null : one('和普通话意思比', r.zh, b));
      }
      function addLog(who, text) {
        var r = refs();
        log.unshift({ t: Date.now(), d: dia.name, clip: mode === 'clip' ? clipId : 'yubao-' + sent.id + '-' + dia.id, ref: r.wu, model: who, out: text });
        log = log.slice(0, 60); store('lm-listen-log', JSON.stringify(log)); drawLog();
      }
      function drawRight(result) {
        clear(right);
        runBtn = h('button', { type: 'button', class: 'btn btn-seal btn-lg', onclick: run }, engineReady ? '识别这段' : '下载模型并识别');
        var pg = h('div', { class: 'dlbar', hidden: true }, h('i')), st = h('p', { class: 'try-st', role: 'status', 'aria-live': 'polite' });
        right.appendChild(h('h2', null, h('span', { class: 'brush', text: '机器写的' })));
        if (result) right.appendChild(result);
        right.appendChild(h('div', { class: 'row' }, runBtn, engineReady ? null : h('span', { class: 'muted', text: '第一次要下载 133 MB，建议连 Wi-Fi；之后存在浏览器里。' })));
        right.appendChild(pg); right.appendChild(st);
        right.appendChild(h('p', { class: 'muted' }, '用的是 WenetSpeech-Wu 的吴语模型，在你的电脑或手机上算，声音不离开设备。它的训练数据以上海话、苏州话为主，杭州话约占 7.4%。', src(L.engine.src, '模型出处 ↗')));
        var other = h('textarea', { id: 'otherOut', rows: '2', placeholder: '例如：对着手机输入法说同一句，把它写出的字粘到这里' });
        var name = h('input', { id: 'otherName', type: 'text', maxlength: '30', placeholder: '软件名，例如：讯飞输入法' });
        right.appendChild(h('details', { class: 'other', open: !!drawRight.other }, h('summary', { text: '换别的软件听，把结果拿来比' }), other, h('div', { class: 'row' }, name, h('button', { type: 'button', class: 'btn', text: '算一算', onclick: function () {
          var t = other.value.trim(); if (!t) { other.focus(); return; }
          var who = name.value.trim() || '别的软件'; addLog(who, t); drawRight.other = true; drawRight(verdict(who, t)); drawRight.other = false; paint();
        } }))));
        runBtn.disabled = !pcm || busy;

        function run() {
          if (!pcm || busy) return;
          var data = pcm, my = turn; busy = true; runBtn.disabled = true; pg.hidden = engineReady;
          if (!engine) engine = root.ListenEngine.create(L.engine);
          st.classList.remove('bad'); st.textContent = engineReady ? '正在听……' : '准备下载模型……';
          engine.load(function (p) {
            if (p.stage === 'download') { pg.firstChild.style.width = Math.min(100, p.got / p.total * 100) + '%'; st.textContent = '下载模型 ' + Math.round(p.got / 1e6) + ' / ' + Math.round(p.total / 1e6) + ' MB'; }
            else st.textContent = p.stage === 'cache' ? '从浏览器里取出模型……' : '模型到了，正在启动……';
          }).then(function () { engineReady = true; pg.hidden = true; st.textContent = '正在听……'; return engine.recognize(data); }).then(function (r) {
            busy = false; if (my !== turn) { drawRight(); return; }
            addLog(L.engine.name, r.text); drawRight(verdict(L.engine.name, r.text, r.ms));
          }).catch(function (e) {
            busy = false; runBtn.disabled = false; pg.hidden = true; st.classList.add('bad');
            st.textContent = e.message + '。可以先用下面“换别的软件听”，或到对照面板看已经跑好的结果。';
          });
        }
      }
      function csv() {
        function q(v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
        return '﻿model,clip,ref,out\n' + log.map(function (r) { return [r.model, r.clip, r.ref, r.out].map(q).join(','); }).join('\n');
      }
      function drawLog() {
        clear(logBox); logBox.hidden = !log.length; if (!log.length) return;
        var msg = h('span', { class: 'muted', role: 'status' });
        logBox.appendChild(h('h2', null, h('span', { class: 'brush', text: '试过的' }), h('small', { text: log.length + ' 次，只存文字，不存声音' })));
        logBox.appendChild(h('div', { class: 'tw' }, h('table', { class: 'imp-t' }, h('thead', null, h('tr', null, ['方言', '参考答案', '写出来的字', '谁写的', '字错误率'].map(function (t) { return h('th', { text: t }); }))), h('tbody', null, log.slice(0, 12).map(function (r) {
          return h('tr', null, h('td', { text: r.d }), h('td', { text: r.ref }), h('td', null, diffLine(r.ref, r.out)), h('td', { text: r.model }), h('td', { text: pct(C.cer(r.ref, r.out).cer) }));
        })))));
        logBox.appendChild(h('div', { class: 'row' },
          h('button', { type: 'button', class: 'btn', text: '放进对照面板', onclick: function () { merge(clean(log)); go('compare'); } }),
          h('button', { type: 'button', class: 'btn', text: '复制成表格', onclick: function () { navigator.clipboard.writeText(csv()).then(function () { msg.textContent = '已复制，可以粘进表格软件'; }, function () { msg.textContent = '浏览器不让复制'; }); } }),
          h('button', { type: 'button', class: 'btn btn-text', text: '清空', onclick: function () { log = []; store('lm-listen-log', '[]'); drawLog(); } }), msg));
      }
      function draw() {
        pick(); drawLeft(); drawRight(); if (mode === 'clip' && !pcm) loadClip();
      }
      page.appendChild(api.pageHead('试音', '杭州话语音测试', '先听杭州话，也能试上海话、苏州话',
        '放一段录音，或者自己念一句，看机器写出什么字，再和参考答案逐字对照。'));
      page.appendChild(head('listen'));
      page.appendChild(dTabs);
      page.appendChild(h('div', { class: 'try' }, left, right));
      page.appendChild(logBox);
      page.appendChild(h('p', { class: 'muted lab-foot' }, L.sentencesNote, ' ', src(L.sentencesSrc)));
      draw(); drawLog();
      root.addEventListener('lm-theme', function again() { if (page.isConnected) paint(); else root.removeEventListener('lm-theme', again); });
      return page;
    }
    return { listen: listen, compare: compare };
  };
})(typeof self !== 'undefined' ? self : this);
