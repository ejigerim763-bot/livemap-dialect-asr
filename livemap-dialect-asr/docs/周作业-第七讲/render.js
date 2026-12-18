const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(dir, 'page.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  // 溢出检查：任何内容块的底边越过尾注顶线，或越出页面
  const r = await p.evaluate(() => {
    const page = document.querySelector('.page').getBoundingClientRect();
    const foot = document.querySelector('.foot').getBoundingClientRect();
    const rows = [...document.querySelectorAll('.row')].map(e => Math.round(e.getBoundingClientRect().bottom));
    const wide = [...document.querySelectorAll('.blk, table, svg, .rev, .gaps')].filter(e => e.scrollWidth > e.clientWidth + 1).length;
    const fonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family);
    return { pageH: Math.round(page.height), footTop: Math.round(foot.top), lastRowBottom: rows[rows.length - 1], rows, wide, fonts };
  });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: path.join(dir, 'preview.png'), fullPage: false });
  if (process.argv[3] === 'pdf') await p.pdf({ path: path.join(dir, process.argv[4]), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
