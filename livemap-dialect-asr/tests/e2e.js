/*
 * 端到端测试（构建者自测用）。用法：
 *   1. 另开终端：node tests/mock-llm.js            （模拟大模型接口）
 *   2. 另开终端：PORT=8090 ADMIN_TOKEN=test-admin-token-1234567890 AI_BASE_URL=http://127.0.0.1:9911/v1 \
 *              AI_API_KEY=sk-test DATA_DIR=/tmp/livemap-test node server.js
 *   3. node tests/e2e.js                             （需要已安装 playwright）
 * 测试会写入带“测试”字样的反馈，请只对测试数据目录运行，不要对正式数据运行。
 */
const { chromium } = require('playwright');
const B = 'http://localhost:8090/';
const OUT = process.argv[2] || require('path').join(__dirname, 'shots'); require('fs').mkdirSync(OUT, { recursive: true });
const results = [];
function check(name, ok, info) { results.push((ok ? 'PASS ' : 'FAIL ') + name + (info ? ' — ' + info : '')); }
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  // 主流程在“减少动态效果”下跑，避免页面切换动画造成时序不确定；动画路径另在下方单独测试
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' });
  // v0.3 默认翻卡；多数旧测试按列表读法写，测试开始时先切到列表（只在第一次打开时设置，之后尊重页面里的切换）
  const LIST_FIRST = () => { try { if (!sessionStorage.getItem('t0')) { localStorage.setItem('lm-read-mode', 'list'); sessionStorage.setItem('t0', '1'); } } catch (e) {} };
  await ctx.addInitScript(LIST_FIRST);
  const page = await ctx.newPage(); page.setDefaultTimeout(8000);
  // 准备数据：一条含 HTML 的反馈 + 管理员回复
  const TOKEN = 'test-admin-token-1234567890';
  const seed = await (await fetch(B + 'api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: '解释不清', content: '测试：<img src=x onerror=alert(1)> CER 为什么能超过100%？', target: { map: 'domain', node: 'd-cer' }, status: '已处理', reply: '伪造' }) })).json();
  const seedId = seed.item.id;
  check('visitor cannot set status on create', seed.item.status === '待处理' && seed.item.reply === '');
  await fetch(B + 'api/admin/feedback/' + seedId, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify({ status: '已处理', reply: '已修改：在卡片中补充说明插入错误也计入。', version: 'v0.2' }) });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror ' + e.message));

  await page.goto(B);
  await page.waitForSelector('.quest');
  await page.screenshot({ path: OUT + '/1-home.png', fullPage: true });
  check('home quest has 8 steps', (await page.locator('.quest li').count()) === 8);

  for (const r of ['domain', 'eco', 'cog', 'listen', 'ask', 'glossary', 'unknowns', 'updates', 'feedback', 'review', 'home']) {
    await page.click(`.nav a[data-route="${r}"], .foot a[href="#${r}"] >> nth=0`);
    await page.waitForTimeout(150);
    const cur = await page.locator('.nav a[aria-current="page"]').getAttribute('data-route').catch(() => null);
    check('nav to ' + r, (await page.evaluate(() => location.hash)) === '#' + r && (r === 'review' || cur === r), 'current=' + cur);
  }
  // 卡片 → 详情 → 跨地图 → 返回 → 关闭
  await page.goto(B + '#domain'); await page.waitForSelector('.card');
  check('domain map cards (17, list mode)', (await page.locator('.card').count()) === 17);
  check('deleted card is gone', (await page.locator('#card-d-own-testset').count()) === 0);
  await page.locator('#card-d-finetune .open').click();
  await page.waitForSelector('#panel:not([hidden])');
  check('panel opens with title', (await page.locator('#panelTitle').textContent()).includes('微调'));
  check('chart rendered', (await page.locator('.chart svg rect').count()) === 8);
  await page.screenshot({ path: OUT + '/2-panel.png' });
  await page.locator('.rel-list button', { hasText: '西北工业大学' }).click();
  await page.waitForTimeout(150);
  check('cross-map to eco', (await page.locator('#panelTitle').textContent()).includes('ASLP') && (await page.evaluate(() => location.hash)) === '#n-e-aslp');
  check('eco map rendered under panel', (await page.locator('.map-head.eco').count()) === 1);
  check('back button shows prev', (await page.locator('#panelBack').textContent()).includes('微调'));
  await page.goto(B + '#n-c-case-compare');
  await page.waitForTimeout(150);
  check('deep link to cog case', (await page.locator('#panelTitle').textContent()).includes('加数据') && (await page.locator('.steps li').count()) === 5);
  // 回到领域，测试返回按钮链
  await page.goto(B + '#domain'); await page.waitForSelector('.card');
  await page.locator('#card-d-finetune .open').click();
  await page.locator('.rel-list button', { hasText: '加数据，还是换模型' }).click();
  await page.waitForTimeout(150);
  await page.locator('#panelBack').click();
  await page.waitForTimeout(150);
  check('back returns to previous card', (await page.locator('#panelTitle').textContent()).includes('微调') && (await page.locator('.map-head.domain, .map-head:not(.eco):not(.cog)').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.closest('.card') && document.activeElement.closest('.card').id);
  check('Esc closes and focus returns to card', (await page.locator('#panel').isHidden()) && focused === 'card-d-finetune', 'focused=' + focused);

  // 舆图：三图合一
  await page.goto(B + '#atlas'); await page.waitForSelector('.atlas-svg .place');
  check('atlas shows all 40 places (2 flows drawn as currents)', (await page.locator('.atlas-svg .place').count()) === 40 && (await page.locator('.atlas-svg .flows .flow').count()) === 2);
  check('atlas draws quest route + 8 seals', (await page.locator('.atlas-svg .route').count()) === 1 && (await page.locator('.atlas-svg .qseal').count()) === 8);
  await page.hover('.place[data-id="c-case-compare"]');
  check('atlas hover highlights links', (await page.locator('.atlas-svg .edge.on').count()) >= 3 && (await page.locator('.atlas-note b').textContent()).includes('加数据'));
  await page.click('.place[data-id="e-aslp"]'); await page.waitForTimeout(150);
  check('atlas place opens detail over atlas', (await page.locator('#panelTitle').textContent()).includes('ASLP') && (await page.locator('.atlas-svg').count()) === 1);
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  await page.focus('.place[data-id="d-cer"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  check('atlas keyboard Enter opens place', (await page.locator('#panelTitle').textContent()).includes('CER'));
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  await page.click('.atlas-svg .region-cog .region-glyph'); await page.waitForTimeout(200);
  check('atlas region click enters map', (await page.evaluate(() => location.hash)) === '#cog' && (await page.locator('.card').count()) === 10);

  // CER 计算器
  await page.goto(B + '#n-d-cer'); await page.waitForSelector('#cerRef');
  await page.fill('#cerRef', '今天天气很好'); await page.fill('#cerHyp', '今天天汽很好啊');
  const cerTxt = await page.locator('.cer-big').textContent();
  check('CER calc (1 sub + 1 ins / 6 = 33.33%)', cerTxt === '33.33%', cerTxt);

  // v0.2：首页三道门
  await page.goto(B + '#home'); await page.waitForSelector('.gates');
  check('home gates link to 3 maps', JSON.stringify(await page.locator('.gates a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) === '["#domain","#eco","#cog"]');
  await page.click('.gate-eco'); await page.waitForTimeout(150);
  check('gate enters eco map', (await page.evaluate(() => location.hash)) === '#eco' && (await page.locator('.card').count()) === 15);
  // 地图页的局部舆图
  check('map page shows its own redrawn map (eco = river)', (await page.locator('.map-atlas .scene-svg.scene-eco').count()) === 1 && (await page.locator('.map-atlas .place').count()) === 13 && (await page.locator('.map-atlas .sc-river').count()) === 1 && (await page.locator('.map-atlas .sc-portal').count()) === 2);
  // v0.4 关系线：两条关系线画成色带而不是地点；采集线上有“关”字印
  check('eco river draws 2 flows and gates', (await page.locator('.map-atlas .flows .flow').count()) === 2 && (await page.locator('.map-atlas .flow-gates .fgate').count()) >= 3 && (await page.locator('.map-atlas .sc-zone').count()) === 3 && (await page.locator('.map-atlas .sc-edge.clash').count()) >= 1);
  check('eco guide lists 3 camps with reps and 3 clashes', (await page.locator('.map-guide .camps .camp').count()) === 3 && (await page.locator('.map-guide .camps .camp-rep').count()) === 9 && (await page.locator('.map-guide .clashes li').count()) === 3);
  await page.locator('.map-atlas .flow').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  check('flow opens its card with branches', (await page.locator('#panelTitle').textContent()).includes('碰撞线') && (await page.locator('#panel .flow-branch').count()) >= 2);
  await page.locator('#panel .flow-node', { hasText: '数据堂' }).first().click(); await page.waitForTimeout(150);
  check('flow step opens actor; actor lists its flows', (await page.evaluate(() => location.hash)) === '#n-e-datatang' && (await page.locator('#panel .flow-tag').count()) === 2);
  await page.locator('#panel .gate-chip').first().click(); await page.waitForTimeout(150);
  check('gate chip opens consent rule card', (await page.evaluate(() => location.hash)) === '#n-e-rule-consent');
  // v0.5 新栏目：领域卡有“我们的理解”和“通过学习我们知道了”；认知卡九张不显示状态标记
  await page.goto(B + '#n-d-tone'); await page.waitForSelector('#panelTitle'); await page.waitForTimeout(150);
  const secs = await page.locator('#panel .d-sec > h3').allTextContents();
  check('domain card shows understanding + learned, no unknowns', secs[0] === '我们的理解' && secs.includes('通过学习我们知道了') && !secs.includes('我们还不知道') && (await page.locator('#panel .learned .v-pending').count()) >= 1);
  await page.goto(B + '#n-c-system'); await page.waitForSelector('#panelTitle'); await page.waitForTimeout(150);
  check('plain cog card hides seal, status chips and draft notice', (await page.locator('#panel .d-seal').count()) === 0 && (await page.locator('#panel .d-head .chip.v-inferred, #panel .d-head .chip.draft').count()) === 0 && (await page.locator('#panel .notice.warn').count()) === 0 && (await page.locator('#panel .d-understanding p').count()) === 3);
  // v0.6：生态卡片有“我们的理解”且不显示状态标记；山、亭上方有读图说明
  await page.goto(B + '#n-e-datatang'); await page.waitForSelector('#panelTitle'); await page.waitForTimeout(150);
  check('eco card has understanding and no badges', (await page.locator('#panel .d-understanding p').count()) === 2 && (await page.locator('#panel .d-seal, #panel .notice.warn, #panel .chip.v-round1').count()) === 0);
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  for (const [k, n] of [['domain', 6], ['cog', 4]]) {
    await page.goto(B + '#' + k); await page.waitForSelector('.map-guide');
    check(k + ' map has guide with ' + n + ' categories and 3 links', (await page.locator('.map-guide .camps .camp').count()) === n && (await page.locator('.map-guide .clashes li').count()) === 3);
  }
  await page.goto(B + '#eco'); await page.waitForSelector('.map-atlas .portal-cog');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  await page.click('.map-atlas .portal-cog'); await page.waitForTimeout(700);
  check('scene portal leads to the cog garden map', (await page.evaluate(() => location.hash)) === '#cog' && (await page.locator('.map-atlas .scene-cog .sc-pond').count()) === 1);
  await page.goto(B + '#eco'); await page.waitForSelector('.card');
  check('category headers numbered', (await page.locator('.cat-head .cat-num').count()) === 5 && (await page.locator('.cat-title p').first().textContent()).length > 4);
  // 侧边目录
  await page.click('#drawerBtn'); await page.waitForTimeout(150);
  check('drawer opens', await page.locator('#drawer').isVisible() && (await page.getAttribute('#drawerBtn', 'aria-expanded')) === 'true');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  check('drawer closes with Esc', await page.locator('#drawer').isHidden());
  await page.click('#drawerBtn'); await page.locator('.dr-domain .dr-cat', { hasText: '软件与模型' }).click(); await page.waitForTimeout(200);
  check('drawer category link filters map', (await page.evaluate(() => location.hash)) === '#domain' && (await page.locator('.card').count()) === 4 && await page.locator('#drawer').isHidden());
  // 翻卡
  await page.click('.mode-switch button:nth-child(2)'); await page.waitForTimeout(150);
  check('flip mode opens chosen deck', (await page.locator('.flip .card.big.front').count()) === 1 && (await page.locator('.flip .card.big.back').count()) === 1 && (await page.locator('.flip-count').textContent()) === '1 / 4');
  await page.locator('.filters button', { hasText: '全部' }).click(); await page.waitForTimeout(100);
  check('flip mode deck overview', (await page.locator('.deck').count()) === 6);
  await page.locator('.deck', { hasText: '核心概念' }).click(); await page.waitForTimeout(150);
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(100);
  check('arrow key flips to next card', (await page.locator('.flip-count').textContent()) === '2 / 5');
  await page.click('.flip-btn.prev'); await page.click('.flip-btn.prev'); await page.waitForTimeout(100);
  check('prev wraps around', (await page.locator('.flip-count').textContent()) === '5 / 5');
  const box = await page.locator('.flip-stage').boundingBox();
  await page.mouse.move(box.x + box.width * 0.7, box.y + 120); await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + 125, { steps: 8 }); await page.mouse.move(box.x + box.width * 0.2, box.y + 125, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(150);
  check('mouse drag flips card', (await page.locator('.flip-count').textContent()) === '1 / 5');
  await page.locator('.flip .card.big.front .flip-turn').click(); await page.waitForTimeout(150);
  check('翻面 button turns the card to the back', (await page.locator('.flip-inner.is-flipped').count()) === 1 && await page.evaluate(() => document.querySelector('.flip .card.big.front').inert && !document.querySelector('.flip .card.big.back').inert));
  await page.keyboard.press('f'); await page.waitForTimeout(100);
  check('F key flips back to the front', (await page.locator('.flip-inner.is-flipped').count()) === 0);
  await page.locator('.flip .card.big.front .open').click(); await page.waitForSelector('#panel:not([hidden])');
  check('big card opens enlarged detail', (await page.locator('#panelTitle').count()) === 1 && (await page.locator('#panel').boundingBox()).width > 900);
  // 本卡新词 → 词典
  await page.goto(B + '#n-d-finetune'); await page.waitForSelector('.d-terms');
  await page.locator('.d-terms a', { hasText: '同源偏差' }).click(); await page.waitForTimeout(250);
  check('term chip opens glossary entry', (await page.evaluate(() => location.hash)) === '#g-same-source' && (await page.locator('#g-same-source.is-focus').count()) === 1 && await page.locator('#panel').isHidden());
  check('glossary has 45 terms (too-basic ones removed)', (await page.locator('.gl-item').count()) === 45 && (await page.locator('#g-gpu, #g-open').count()) === 0);
  await page.fill('#glQ', '字错误率'); await page.waitForTimeout(100);
  check('glossary search filters', (await page.locator('.gl-item:not([hidden])').count()) >= 1 && (await page.locator('.gl-item:not([hidden])').count()) < 10);
  // 核实进度
  await page.goto(B + '#unknowns'); await page.waitForSelector('.kq');
  check('verification: 9 done / 2 pending, folded', (await page.locator('.vf-col.done li').count()) === 9 && (await page.locator('.vf-col.todo li').count()) === 2 && await page.locator('.vf').isHidden());
  await page.goto(B + '#n-d-kaldi'); await page.waitForSelector('#panel:not([hidden])');
  check('verified fact carries round-1 label', (await page.locator('.facts .chip.v-round1').count()) >= 1);
  await page.keyboard.press('Escape');
  await page.goto(B + '#domain'); await page.click('.mode-switch button:nth-child(1)'); await page.waitForTimeout(100);
  await page.evaluate(() => { try { localStorage.removeItem('lm-read-mode'); } catch (e) {} });

  // 反馈：从卡片进入
  await page.goto(B + '#n-e-waytoagi'); await page.waitForSelector('#panel:not([hidden])');
  await page.getByRole('button', { name: '对此内容提反馈' }).click();
  await page.waitForSelector('#fbContent');
  check('feedback target prefilled', (await page.inputValue('#fbMap')) === 'eco' && (await page.inputValue('#fbNode')) === 'e-waytoagi');
  await page.selectOption('#fbType', '来源问题');
  await page.click('form.form button[type=submit]');
  check('empty content blocked', (await page.locator('form.form .notice.bad').textContent()).includes('具体内容'));
  await page.fill('#fbContent', '测试：这张卡片写了“待阅读”，建议补上具体读了哪篇材料。');
  await page.fill('#fbLink', 'ftp://bad');
  await page.click('form.form button[type=submit]');
  check('bad link blocked client side', (await page.locator('form.form .notice.bad').textContent()).includes('http'));
  await page.fill('#fbLink', 'https://www.waytoagi.com/');
  await page.click('form.form button[type=submit]');
  await page.waitForSelector('form.form .notice.ok');
  const newId = (await page.locator('form.form .notice.ok a').textContent()).trim();
  check('submit success shows id', /^F-\d{4}$/.test(newId), newId);
  await page.screenshot({ path: OUT + '/3-feedback.png', fullPage: true });
  check('XSS rendered as text', (await page.locator('.fb-list img').count()) === 0 && (await page.locator('.fb-list').textContent()).includes('<img src=x'));
  await page.reload(); await page.waitForSelector('.fb-item');
  check('feedback persists after reload', (await page.locator('#fb-' + newId).count()) === 1);
  check('reply visible publicly', (await page.locator('#fb-' + seedId + ' .reply').textContent()).includes('已修改'));
  await page.selectOption('#fbFilterStatus', '已处理');
  check('status filter', (await page.locator('.fb-item').count()) >= 1 && (await page.locator('.fb-item .chip.s-待处理').count()) === 0);
  await page.selectOption('#fbFilterStatus', 'all'); await page.selectOption('#fbFilterMap', 'eco');
  check('map filter', (await page.locator('.fb-item').count()) >= 1 && (await page.locator('.fb-item', { hasText: '生态地图' }).count()) === (await page.locator('.fb-item').count()));
  check('no admin controls for visitors', (await page.locator('.admin-row').count()) === 0);

  // 另一台“设备”
  // 默认读法：全新访客打开地图页应看到翻卡卡组
  const ctxF = await browser.newContext({ viewport: { width: 1280, height: 860 } });
  const pf = await ctxF.newPage();
  pf.on('pageerror', e => errors.push('anim pageerror ' + e.message));
  await pf.goto(B + '#home'); await pf.waitForSelector('.gates');
  check('animated: title written char by char', (await pf.locator('.vtitle .ch').count()) === 9 && (await pf.getAttribute('.vtitle', 'aria-label')) === '机器能听懂杭州话吗');
  await pf.click('.gate-cog'); await pf.waitForTimeout(1200);
  check('animated: page transition lands on cog map', (await pf.evaluate(() => location.hash)) === '#cog' && (await pf.locator('.map-atlas .scene-cog').count()) === 1);
  check('flip mode is the default', (await pf.locator('.deck').count()) === 4 && (await pf.locator('.mode-switch button[aria-pressed="true"]').textContent()).includes('翻卡'));
  await pf.locator('.deck').nth(1).click(); await pf.waitForTimeout(900);
  await pf.click('.flip-btn.next'); await pf.waitForTimeout(80);
  const during = await pf.locator('.flip-slide').count();
  await pf.waitForTimeout(700);
  check('animated: old card flies out, then is removed', during === 2 && (await pf.locator('.flip-slide').count()) === 1 && (await pf.locator('.flip-count').textContent()) === '2 / 3');
  // 真实鼠标：点卡片正文（带手抖）打开详情；点身后卡叠、拖动、触控板横滑都能翻页
  const fb = await pf.locator('.flip-slide:last-child .card.front').boundingBox();
  await pf.mouse.move(fb.x + fb.width * 0.4, fb.y + fb.height * 0.45); await pf.mouse.down(); await pf.mouse.move(fb.x + fb.width * 0.4 + 5, fb.y + fb.height * 0.45 + 3); await pf.mouse.up(); await pf.waitForTimeout(700);
  check('mouse: clicking a flip card opens its details', !(await pf.locator('#panel').isHidden()));
  await pf.keyboard.press('Escape'); await pf.waitForTimeout(300);
  const g1 = await pf.locator('.flip-ghost.g1').boundingBox();
  await pf.mouse.click(g1.x + g1.width - 5, g1.y + g1.height / 2); await pf.waitForTimeout(800);
  check('mouse: clicking the stack behind pages forward', (await pf.locator('.flip-count').textContent()) === '3 / 3' && await pf.locator('#panel').isHidden());
  const fb2 = await pf.locator('.flip-slide:last-child .card.front').boundingBox();
  await pf.mouse.move(fb2.x + fb2.width * 0.3, fb2.y + 100); await pf.mouse.down(); await pf.mouse.move(fb2.x + fb2.width * 0.75, fb2.y + 104, { steps: 10 }); await pf.mouse.up(); await pf.waitForTimeout(800);
  check('mouse: dragging right pages back without opening details', (await pf.locator('.flip-count').textContent()) === '2 / 3' && await pf.locator('#panel').isHidden());
  await pf.mouse.wheel(120, 0); await pf.waitForTimeout(800);
  check('mouse: horizontal trackpad swipe pages', (await pf.locator('.flip-count').textContent()) === '3 / 3');
  await pf.locator('.flip-slide:last-child .card.front .flip-turn').click(); await pf.waitForTimeout(1000);
  const bb = await pf.locator('.flip-slide:last-child .card.back').boundingBox();
  await pf.mouse.click(bb.x + bb.width * 0.4, bb.y + bb.height * 0.4); await pf.waitForTimeout(700);
  check('mouse: clicking the back of a turned card opens details', !(await pf.locator('#panel').isHidden()));
  await pf.keyboard.press('Escape'); await pf.waitForTimeout(300);
  await pf.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await pf.waitForTimeout(300);
  check('animated: reading progress bar grows', await pf.evaluate(() => /scaleX\(0\.[1-9]|scaleX\(1/.test(document.getElementById('progress').style.transform)));
  await ctxF.close();
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await ctx2.addInitScript(LIST_FIRST);
  const p2 = await ctx2.newPage();
  p2.on('pageerror', e => errors.push('m pageerror ' + e.message));
  await p2.goto(B + '#feedback'); await p2.waitForSelector('.fb-item');
  check('other device sees new feedback', (await p2.locator('#fb-' + newId).count()) === 1);
  // 卡片角标
  await p2.goto(B + '#eco'); await p2.waitForSelector('.card');
  await p2.waitForTimeout(300);
  check('card badge shows open feedback', (await p2.locator('#card-e-waytoagi .chip.fb').count()) === 1);
  // 手机横向溢出
  for (const r of ['home', 'atlas', 'atlas-3', 'listen', 'compare', 'domain', 'eco', 'cog', 'ask', 'glossary', 'unknowns', 'updates', 'feedback', 'review', 'n-d-path', 'n-d-finetune', 'n-d-cer']) {
    await p2.goto(B + '#' + r); await p2.waitForTimeout(250);
    const ov = await p2.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('mobile no overflow #' + r, ov <= 0, 'overflow=' + ov);
  }
  await p2.goto(B + '#home'); await p2.waitForTimeout(200);
  check('mobile: bottom tab bar instead of top nav', await p2.locator('.tabbar').isVisible() && await p2.locator('.nav').isHidden());
  await p2.screenshot({ path: OUT + '/4-mobile-home.png', fullPage: true });
  await p2.click('#tabMore'); await p2.waitForTimeout(150);
  check('mobile: tab opens drawer', await p2.locator('#drawer').isVisible());
  await p2.locator('.drawer a[data-route="glossary"]').click(); await p2.waitForTimeout(150);
  check('mobile: drawer link navigates and closes', (await p2.evaluate(() => location.hash)) === '#glossary' && await p2.locator('#drawer').isHidden());
  await p2.goto(B + '#n-c-case-boundary'); await p2.waitForTimeout(250);
  await p2.screenshot({ path: OUT + '/5-mobile-panel.png' });

  // 管理页
  const p3 = await ctx.newPage();
  await p3.goto(B + 'admin');
  await p3.fill('#token', 'wrong-token-xxxxxxxx'); await p3.click('#enter'); await p3.waitForTimeout(300);
  check('admin rejects wrong token', (await p3.locator('#loginMsg').textContent()).includes('不正确'));
  await p3.fill('#token', TOKEN); await p3.click('#enter');
  await p3.waitForSelector('#board:not([hidden]) .fb-item');
  const item = p3.locator('.fb-item', { hasText: newId });
  await item.locator('select').selectOption('处理中');
  await item.locator('textarea').fill('已收到。本组还没有阅读 WaytoAGI 的具体材料，读完后补充，暂缓处理。');
  await item.getByRole('button', { name: '保存' }).click();
  await item.locator('text=已保存').waitFor();
  await p2.goto(B + '#fb-' + newId); await p2.waitForSelector('.fb-item'); await p2.waitForTimeout(200);
  check('visitor sees admin reply/status', (await p2.locator('#fb-' + newId + ' .chip.s-处理中').count()) === 1 && (await p2.locator('#fb-' + newId + ' .reply').textContent()).includes('暂缓'));
  // 删除测试数据
  const t = p3.locator('.fb-item', { hasText: '测试 限流 21' });
  const n21 = await t.count();
  if (n21) { await t.getByRole('button', { name: /删除/ }).click(); await t.getByRole('button', { name: /确认删除/ }).click(); await p3.waitForTimeout(300); }
  check('admin delete test row', n21 === 0 || (await p3.locator('.fb-item', { hasText: '测试 限流 21' }).count()) === 0);

  // 问地图
  await page.goto(B + '#ask'); await page.waitForSelector('.samples button');
  await page.locator('.samples button').nth(3).click();
  await page.waitForSelector('.answer p');
  await page.waitForTimeout(200);
  check('ask answer has citation chips', (await page.locator('.answer p .cite').count()) >= 2);
  check('uncited paragraph flagged', (await page.locator('.answer p.uncited').count()) === 1);
  check('removed fake citation noted', (await page.locator('.answer').textContent()).includes('已移除 1 处'));
  check('think tags stripped', !(await page.locator('.answer').textContent()).includes('内部推理'));
  await page.screenshot({ path: OUT + '/6-ask.png', fullPage: true });
  // 从卡片“唱反调”
  await page.goto(B + '#n-c-case-compare'); await page.waitForSelector('#panel:not([hidden])');
  await page.getByRole('button', { name: '让 AI 唱反调' }).click();
  await page.waitForSelector('.answer p .cite');
  check('challenge from card auto-runs', (await page.inputValue('#askQ')).includes('加数据'));

  // 暗色模式截图
  const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' });
  const p4 = await ctx3.newPage();
  await p4.goto(B + '#n-d-finetune'); await p4.waitForTimeout(300);
  await p4.screenshot({ path: OUT + '/7-dark-panel.png' });

  check('no console errors', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  console.log('\n' + results.filter(r => r.startsWith('PASS')).length + '/' + results.length + ' passed');
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e); process.exit(1); });
