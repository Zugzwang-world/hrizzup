// Usage: node tools/phone-sheet.cjs <out.jpg> <category/slug> [...]   (up to 10 ids reads best)
// Opens each component's demo at phone size (360x740), and puts the screenshots on one
// labelled sheet, 5 per row, so a reviewer can judge the phone layout of many demos at once.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
(async () => {
  const [out, ...ids] = process.argv.slice(2);
  const root = path.resolve(__dirname, '..', 'components');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ik-phone-'));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
  const cells = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const file = path.join(root, id, 'index.html');
    const shot = path.join(dir, `${i}.jpg`);
    let note = '';
    if (!fs.existsSync(file)) { cells.push(`<figure><div class="x"></div><figcaption>${id} (missing)</figcaption></figure>`); continue; }
    const page = await ctx.newPage();
    try {
      await page.goto('file://' + file, { waitUntil: 'load', timeout: 15000 });
      await page.waitForTimeout(900);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
      if (m.sw > 361) note = ` · scrolls sideways (${m.sw}px)`;
      else if (m.sh > 760) note = ` · page ${m.sh}px tall`;
      await page.screenshot({ path: shot, type: 'jpeg', quality: 72 });
    } catch (e) { note = ' · ' + String(e.message).slice(0, 60); }
    await page.close();
    cells.push(`<figure><img src="file://${shot}" alt=""><figcaption>${id}${note}</figcaption></figure>`);
  }
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#222;font:12px/1.25 monospace;color:#fff}
    main{display:grid;grid-template-columns:repeat(5,270px);gap:6px;padding:6px}
    figure{margin:0;background:#000} img,.x{display:block;width:270px;height:555px;background:#400}
    figcaption{padding:3px 5px;background:#111;overflow-wrap:anywhere}</style><main>${cells.join('')}</main>`;
  const tmp = path.join(dir, 'sheet.html');
  fs.writeFileSync(tmp, html);
  const page = await b.newPage({ viewport: { width: 1392, height: 400 } });
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.screenshot({ path: out, type: 'jpeg', quality: 62, fullPage: true });
  await b.close();
  fs.rmSync(dir, { recursive: true, force: true });
})();
