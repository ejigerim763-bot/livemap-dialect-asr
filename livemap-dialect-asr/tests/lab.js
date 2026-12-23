/*
 * 试音、对照面板、舆图主线、存疑、搜索、日夜切换的测试。先按 tests/e2e.js 开头的说明开好服务，再运行：
 *   node tests/lab.js [截图目录]
 * 真实识别那几项要先 node scripts/fetch-model.js；没有模型文件时会跳过并说明。
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const B = 'http://localhost:8090/';
const PUB = path.join(__dirname, '..', 'public');
const OUT = process.argv[2] || path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const C = require('../public/core.js'), D = require('../public/data.js'), L = require('../public/data-lab.js');
const results = [];
function check(name, ok, info) { results.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); }

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + path.join(PUB, 'assets/audio/hz-family.wav')] });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce', permissions: ['microphone'] });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  p.on('pageerror', (e) => errors.push('pageerror ' + e.message));
  const go = async (h, sel) => { await p.goto(B + '#' + h); await p.waitForSelector(sel); await p.waitForTimeout(120); };

  // 对照面板：页面上的字错误率和 core.js 现算的一致
  await go('compare', '.cmp li');
  const s = D.asrEval.samples.find((x) => x.id === 'hz-family');
  const want = L.models.map((m) => (C.cer(s.refZh, m.id === 'base' ? s.baseOut : m.id === 'small' ? s.smallOut : L.outputs['hz-family'][m.id]).cer * 100).toFixed(1) + '%');
  const got = await p.locator('.cmp-v b').allTextContents();
  check('compare: 6 models, numbers match core.cer', JSON.stringify(got) === JSON.stringify(want), got.join(' '));
  check('compare: says the group has not trained a model', (await p.locator('#cmpImport').textContent()).includes('没有训练过'));
  check('compare: published before/after groups are labelled as others\' work', (await p.locator('.pair').count()) === 2 && (await p.locator('.pairs').textContent()).split('不是本组训练').length === 3);
  for (let i = 0; i < 4; i++) { await p.locator('.sheet .seg').first().locator('button').nth(i).click(); check('compare: clip ' + (i + 1) + ' lists every model', (await p.locator('.cmp li').count()) === L.models.length); }
  await p.locator('.sheet .seg').first().locator('button').first().click();
  // 导入结果
  await p.fill('.imp textarea', 'model,clip,ref,out\n测试模型,hz-family,,我家里有两个大人和一个小孩儿\n测试模型,自己录的,今朝天气好,今天天气好');
  await p.locator('.imp button', { hasText: '读入' }).click(); await p.waitForTimeout(150);
  check('import: result joins the list at 0%', (await p.locator('.cmp li.imp .cmp-v b').textContent()) === '0.0%');
  check('import: own clip counted in the summary table', (await p.locator('.imp-t').textContent()).includes('2 段'));
  await p.locator('.imp button', { hasText: '读入' }).click(); await p.waitForTimeout(150);
  check('import: reading twice does not duplicate', (await p.locator('.cmp li.imp').count()) === 1);
  await p.reload(); await p.waitForSelector('.cmp li');
  check('import: kept after reload', (await p.locator('.cmp li.imp').count()) === 1);
  await p.fill('.imp textarea', 'model,clip,ref,out\n<img src=x onerror=alert(1)>,hz-family,,<b>粗</b>');
  await p.locator('.imp button', { hasText: '读入' }).click(); await p.waitForTimeout(150);
  check('import: HTML shown as text', (await p.locator('.cmp img, .cmp-m b b').count()) === 0);
  await p.evaluate(() => localStorage.clear());

  // 试音
  await go('listen', '.try');
  check('listen: Hangzhou comes first', (await p.locator('.dia button').first().getAttribute('aria-pressed')) === 'true' && (await p.locator('.dia button').first().textContent()).includes('杭州话'));
  await p.locator('.try .seg').first().locator('button').nth(1).click();
  check('listen: 12 sentences to read', (await p.locator('.try-src select option').count()) === 12);
  await p.locator('.other summary').click();
  await p.fill('#otherName', '别的软件'); await p.fill('#otherOut', L.sentences[0].hz);
  await p.locator('.other button').first().click(); await p.waitForTimeout(150);
  check('listen: pasted result is scored', (await p.locator('.try-log').textContent()).includes('0.0%'));
  if (fs.existsSync(path.join(PUB, 'assets/model/manifest.json'))) {
    await p.locator('.try .seg').first().locator('button').nth(0).click();
    await p.locator('.try-out .btn-seal').first().click();
    await p.waitForSelector('.vd-out b', { timeout: 60000 });
    const txt = await p.locator('.vd-out b').textContent(), ref = L.outputs['hz-family'].wu;
    check('listen: real recognition in browser, within 2 chars of the official tool', C.cer(ref, txt).cer * ref.length <= 2, txt);
    await p.locator('.try .seg').first().locator('button').nth(1).click();
    await p.click('.rec'); await p.waitForTimeout(4200); await p.click('.rec'); await p.waitForTimeout(600);
    await p.locator('.try-out .btn-seal').first().click(); await p.waitForSelector('.vd-out b', { timeout: 30000 });
    const mic = await p.locator('.vd-out b').textContent();
    check('listen: microphone recording is recognised', mic.length > 5, mic);
    await p.screenshot({ path: OUT + '/lab-listen.png', fullPage: true });
  } else results.push('SKIP listen: 没有模型文件，先运行 node scripts/fetch-model.js');

  // 舆图：两种线
  await go('atlas', '.edge-hit');
  check('atlas: every ink line can be hovered', (await p.locator('.edge-hit').count()) === (await p.locator('.edge').count()));
  check('atlas: 7 ink lines sit under the 8-stop route', (await p.locator('.edge.quest').count()) === 7);
  await p.click('.walk .btn-seal');
  const says = [];
  for (let i = 0; i < 8; i++) {
    says.push((await p.locator('.leg').textContent()).trim());
    check('atlas: stop ' + (i + 1) + ' lights the map and shows its card', p.url().endsWith('#atlas-' + (i + 1)) && (await p.locator('.edge.on').count()) > 0 && (await p.locator('.station h3').textContent()) === D.nodes.find((n) => n.id === D.quest.steps[i].node).title);
    if (i < 7) await p.click('.walk .btn-seal');
  }
  check('atlas: each step gives its own reason', new Set(says).size === 8 && says.slice(0, 7).every((x) => x.length > 20));
  await p.locator('.edge-hit').nth(10).dispatchEvent('mouseenter');
  check('atlas: hovering a line shows why', (await p.locator('.atlas-note .ink-rel').count()) >= 1);
  await p.locator('.edge-hit').nth(10).dispatchEvent('mouseleave');
  await p.locator('.walk .seg button').nth(1).click();
  check('atlas: filter to route lines only', await p.locator('.edge:not(.quest)').first().evaluate((e) => getComputedStyle(e).strokeOpacity === '0'));
  // 卡片里的前后站
  await go('n-d-cer', '.step-bar');
  await p.click('.step-bar .nx'); await p.waitForTimeout(150);
  check('card: next stop opens', p.url().endsWith('#n-' + D.quest.steps[4].node));

  // 存疑
  await go('unknowns', '.kq');
  check('unknowns: 9 key questions, each with sources', (await p.locator('.kq').count()) === D.keyQs.length && (await p.locator('.kq .kq-src').count()) === D.keyQs.length);
  await p.locator('.section-head .seg button').nth(3).click();
  check('unknowns: filter by progress', (await p.locator('.kq').count()) === D.keyQs.filter((k) => k.status === 'done').length);
  check('unknowns: 42 originals all accounted for', (await p.locator('.trail tr').count()) === 42);
  await go('k-ya', '#k-ya');
  check('unknowns: deep link to one question', await p.locator('#k-ya').isVisible());

  // 搜索、日夜
  await p.keyboard.press('/'); await p.waitForSelector('dialog.find');
  await p.keyboard.type('微调'); await p.waitForTimeout(100);
  check('search: finds the card first', (await p.locator('.find-res b').first().textContent()).includes('微调'));
  await p.keyboard.press('Enter'); await p.waitForTimeout(200);
  check('search: Enter opens and closes the dialog', /#(n|g|k)-/.test(p.url()) && (await p.locator('dialog.find').count()) === 0, p.url());
  await p.keyboard.press('Escape');
  await go('home', '.gates');
  await p.click('#themeBtn'); await p.reload(); await p.waitForSelector('.gates');
  check('theme: night choice survives reload', (await p.evaluate(() => document.documentElement.dataset.theme)) === 'dark');

  // 录音文件支持拖动进度
  const r = await fetch(B + 'assets/audio/hz-family.wav', { headers: { Range: 'bytes=100-199' } });
  check('server: byte ranges', r.status === 206 && (await r.arrayBuffer()).byteLength === 100);
  const bad = await fetch(B + 'assets/audio/hz-family.wav', { headers: { Range: 'bytes=99999999-' } });
  check('server: bad range refused', bad.status === 416);

  check('no console errors', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  console.log('\n' + results.filter((x) => x.startsWith('PASS')).length + '/' + results.length + ' passed');
  await browser.close();
  if (results.some((x) => x.startsWith('FAIL'))) process.exitCode = 1;
})().catch((e) => { console.log(results.join('\n')); console.error('CRASH', e); process.exit(1); });
