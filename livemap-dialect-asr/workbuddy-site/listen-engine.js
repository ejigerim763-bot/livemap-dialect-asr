/* 试音引擎：在浏览器里跑吴语识别模型，录音不离开这台设备。
 * 模型：WenetSpeech-Wu 的 Conformer-U2++（西北工业大学 ASLP 实验室发布，sherpa-onnx 转成 ONNX INT8）。
 * 步骤：16 kHz 单声道 → 80 维对数梅尔特征（与 Kaldi 一致）→ 模型 → CTC 贪心解码。
 * 同一个文件既作页面脚本，也作 Web Worker：能开 Worker 就在后台算，不卡界面。 */
(function (root) {
  'use strict';
  var IN_WORKER = typeof importScripts === 'function' && typeof document === 'undefined';
  var SR = 16000, WIN = 400, HOP = 160, NFFT = 512, NMEL = 80;

  /* ---------- 特征：参数照 sherpa-onnx 的 features.h（povey 窗、预加重 0.97、去直流、20–7600 Hz、不截边）。
   * 唯一的不同是关掉了随机抖动（dither），好让同一段录音每次得到同样的结果。 ---------- */
  var povey = null, melBank = null, bitrev = null, cosT = null, sinT = null;
  function prepare() {
    if (povey) return;
    var i, j;
    povey = new Float64Array(WIN);
    for (i = 0; i < WIN; i++) povey[i] = Math.pow(0.5 - 0.5 * Math.cos(2 * Math.PI * i / (WIN - 1)), 0.85);
    function mel(f) { return 1127 * Math.log(1 + f / 700); }
    var lo = mel(20), hi = mel(SR / 2 - 400), step = (hi - lo) / (NMEL + 1);
    melBank = [];
    for (var m = 0; m < NMEL; m++) {
      var l = lo + m * step, c = l + step, r = c + step, from = -1, w = [];
      for (i = 0; i < NFFT / 2; i++) {
        var x = mel(i * SR / NFFT);
        if (x > l && x < r) { if (from < 0) from = i; w.push(x <= c ? (x - l) / (c - l) : (r - x) / (r - c)); }
      }
      melBank.push({ from: Math.max(0, from), w: w });
    }
    bitrev = new Uint16Array(NFFT);
    for (i = 0, j = 0; i < NFFT; i++) { bitrev[i] = j; for (var b = NFFT >> 1; b && (j ^= b, !(j & b)); b >>= 1); }
    cosT = new Float64Array(NFFT / 2); sinT = new Float64Array(NFFT / 2);
    for (i = 0; i < NFFT / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / NFFT); sinT[i] = -Math.sin(2 * Math.PI * i / NFFT); }
  }
  function fft(re, im) {
    for (var i = 0; i < NFFT; i++) { var j = bitrev[i]; if (j > i) { var t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (var size = 2; size <= NFFT; size <<= 1) {
      var half = size >> 1, st = NFFT / size;
      for (i = 0; i < NFFT; i += size) for (var k = 0; k < half; k++) {
        var wr = cosT[k * st], wi = sinT[k * st], a = i + k, b = a + half;
        var xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  function fbank(pcm) {
    prepare();
    // 不足整帧时两端镜像补齐（Kaldi 的 snip_edges=false）
    var n = pcm.length, frames = Math.floor((n + HOP / 2) / HOP), out = new Float32Array(frames * NMEL);
    var re = new Float64Array(NFFT), im = new Float64Array(NFFT), buf = new Float64Array(WIN);
    for (var f = 0; f < frames; f++) {
      var start = f * HOP + HOP / 2 - WIN / 2, mean = 0, i;
      for (i = 0; i < WIN; i++) {
        var s = start + i;
        while (s < 0 || s >= n) s = s < 0 ? -s - 1 : 2 * n - 1 - s;
        buf[i] = pcm[s] * 32768; mean += buf[i];
      }
      mean /= WIN;
      for (i = 0; i < WIN; i++) buf[i] -= mean;
      for (i = WIN - 1; i > 0; i--) buf[i] -= 0.97 * buf[i - 1];
      buf[0] -= 0.97 * buf[0];
      re.fill(0); im.fill(0);
      for (i = 0; i < WIN; i++) re[i] = buf[i] * povey[i];
      fft(re, im);
      for (var m = 0; m < NMEL; m++) {
        var bank = melBank[m], e = 0;
        for (i = 0; i < bank.w.length; i++) { var k = bank.from + i; e += bank.w[i] * (re[k] * re[k] + im[k] * im[k]); }
        out[f * NMEL + m] = Math.log(Math.max(e, 1.1920929e-7));
      }
    }
    return { data: out, frames: frames };
  }

  /* ---------- 取模型：先找网站自带的分片，没有再从公开镜像下载；下载后核对 SHA-256，并存进浏览器缓存 ---------- */
  var CACHE = 'shiyin-model-v1';
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function readStream(res, onBytes) {
    if (!res.body || !res.body.getReader) return res.arrayBuffer().then(function (b) { onBytes(b.byteLength); return [new Uint8Array(b)]; });
    var rd = res.body.getReader(), parts = [];
    return (function pump() {
      return rd.read().then(function (r) { if (r.done) return parts; parts.push(r.value); onBytes(r.value.length); return pump(); });
    })();
  }
  function join(parts) {
    var n = parts.reduce(function (a, p) { return a + p.length; }, 0), out = new Uint8Array(n), o = 0;
    parts.forEach(function (p) { out.set(p, o); o += p.length; });
    return out;
  }
  function openCache() { return root.caches ? root.caches.open(CACHE).catch(function () { return null; }) : Promise.resolve(null); }
  function loadModel(cfg, say) {
    var key = cfg.base + 'assets/model/' + cfg.sha256 + '.onnx';
    function verify(bytes) {
      if (!(root.crypto && root.crypto.subtle)) return Promise.resolve(bytes);
      return root.crypto.subtle.digest('SHA-256', bytes).then(function (d) {
        if (hex(d) !== cfg.sha256) throw new Error('模型文件校验不一致，已放弃使用');
        return bytes;
      });
    }
    return openCache().then(function (c) {
      return (c ? c.match(key) : Promise.resolve(null)).then(function (hit) {
        if (hit) { say({ stage: 'cache' }); return hit.arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
        var got = 0;
        function tick(n) { got += n; say({ stage: 'download', got: got, total: cfg.bytes }); }
        var local = fetch(cfg.base + 'assets/model/manifest.json').then(function (r) {
          if (!r.ok) throw new Error('no local model');
          return r.json();
        }).then(function (mf) {
          return mf.parts.reduce(function (p, name) {
            return p.then(function (acc) {
              return fetch(cfg.base + 'assets/model/' + name).then(function (r) { if (!r.ok) throw new Error('分片缺失：' + name); return readStream(r, tick); }).then(function (x) { return acc.concat(x); });
            });
          }, Promise.resolve([]));
        });
        var tried = cfg.remote.reduce(function (p, url) {
          return p.catch(function () { got = 0; return fetch(url, { mode: 'cors', credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return readStream(r, tick); }); });
        }, local);
        return tried.then(join, function () { throw new Error('模型没有下载成功：网站没有自带模型文件，公开镜像也连不上'); }).then(verify).then(function (bytes) {
          if (c) c.put(key, new Response(bytes)).catch(function () { /* 空间不够就不缓存 */ });
          return bytes;
        });
      });
    });
  }

  /* ---------- 推理 ---------- */
  var session = null, tokens = null;
  function init(cfg, say) {
    if (session) return Promise.resolve();
    root.ort.env.wasm.wasmPaths = cfg.base + 'assets/ort/';
    root.ort.env.wasm.numThreads = 1;
    return Promise.all([
      loadModel(cfg, say),
      fetch(cfg.base + 'assets/ort/tokens.txt').then(function (r) { if (!r.ok) throw new Error('字表没有读到'); return r.text(); })
    ]).then(function (r) {
      say({ stage: 'start' });
      tokens = r[1].split('\n').map(function (l) { return l.split(' ')[0]; });
      return root.ort.InferenceSession.create(r[0], { executionProviders: ['wasm'] });
    }).then(function (s) { session = s; });
  }
  function run(pcm) {
    var f = fbank(pcm), t0 = Date.now();
    var feeds = {
      x: new root.ort.Tensor('float32', f.data, [1, f.frames, NMEL]),
      x_lens: new root.ort.Tensor('int64', BigInt64Array.from([BigInt(f.frames)]), [1])
    };
    return session.run(feeds).then(function (o) {
      var lp = o.log_probs, T = lp.dims[1], V = lp.dims[2], d = lp.data, prev = 0, text = '';
      for (var t = 0; t < T; t++) {
        var best = 0, bv = -Infinity;
        for (var v = 0; v < V; v++) { var x = d[t * V + v]; if (x > bv) { bv = x; best = v; } }
        if (best !== 0 && best !== prev && best > 2) text += tokens[best];
        prev = best;
      }
      return { text: text.replace(/▁/g, ' ').trim(), ms: Date.now() - t0 };
    });
  }

  if (IN_WORKER) {
    root.onmessage = function (e) {
      var m = e.data;
      function say(x) { root.postMessage({ id: m.id, progress: x }); }
      Promise.resolve().then(function () {
        if (m.op === 'init') { if (!root.ort) importScripts(m.cfg.base + 'assets/ort/ort.wasm.min.js'); return init(m.cfg, say); }
        return run(m.pcm);
      }).then(function (r) { root.postMessage({ id: m.id, ok: r || true }); }, function (err) { root.postMessage({ id: m.id, error: String(err && err.message || err) }); });
    };
    return;
  }

  /* ---------- 页面一侧：优先用 Worker，开不了就在页面里算 ---------- */
  function create(cfg) {
    cfg = Object.assign({ base: new URL('.', document.baseURI).href }, cfg);
    var worker = null, seq = 0, waits = {}, ready = null;
    function call(op, extra, onProgress) {
      return new Promise(function (ok, bad) {
        var id = ++seq; waits[id] = { ok: ok, bad: bad, p: onProgress };
        worker.postMessage(Object.assign({ id: id, op: op }, extra));
      });
    }
    function loadScript(src) {
      return new Promise(function (ok, bad) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { bad(new Error('推理库没有加载成功')); }; document.head.appendChild(s); });
    }
    function startWorker(onProgress) {
      return new Promise(function (ok, bad) {
        try { worker = new Worker(cfg.base + 'listen-engine.js'); } catch (e) { bad(e); return; }
        worker.onmessage = function (e) {
          var w = waits[e.data.id]; if (!w) return;
          if (e.data.progress) { if (w.p) w.p(e.data.progress); return; }
          delete waits[e.data.id];
          if (e.data.error) w.bad(new Error(e.data.error)); else w.ok(e.data.ok);
        };
        worker.onerror = function () { worker = null; bad(new Error('worker')); };
        call('init', { cfg: cfg }, onProgress).then(ok, bad);
      });
    }
    return {
      load: function (onProgress) {
        if (!ready) {
          ready = startWorker(onProgress).catch(function (e) {
            if (e.message !== 'worker' && worker) throw e;
            worker = null;
            return loadScript(cfg.base + 'assets/ort/ort.wasm.min.js').then(function () { return init(cfg, onProgress || function () {}); });
          });
          ready.catch(function () { ready = null; });
        }
        return ready;
      },
      recognize: function (pcm) { return worker ? call('run', { pcm: pcm }) : run(pcm); }
    };
  }
  root.ListenEngine = { create: create, fbank: fbank, SR: SR };
})(typeof self !== 'undefined' ? self : this);
