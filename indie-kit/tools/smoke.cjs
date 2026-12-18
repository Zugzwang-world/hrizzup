// Usage: node tools/smoke.cjs <category/slug> [...]   or   node tools/smoke.cjs --all
// A cheap "does it actually work" pass: opens each demo, clicks its controls, types in its
// fields, presses a few keys, moves the pointer, and reports any page error, console
// error or blocking dialog. Prints one line per component and exits 1 if any had problems.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
function listIds() {
  const out = [];
  const base = path.join(ROOT, 'components');
  for (const cat of fs.readdirSync(base).sort()) {
    const dir = path.join(base, cat);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const slug of fs.readdirSync(dir).sort()) {
      if (fs.existsSync(path.join(dir, slug, 'index.html'))) out.push(`${cat}/${slug}`);
    }
  }
  return out;
}
(async () => {
  const args = process.argv.slice(2);
  const ids = args.includes('--all') ? listIds() : args.filter((a) => !a.startsWith('--'));
  const browser = await chromium.launch();
  let bad = 0;
  for (const id of ids) {
    const file = path.join(ROOT, 'components', id, 'index.html');
    if (!fs.existsSync(file)) { console.log(`${id}: MISSING`); bad += 1; continue; }
    const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + String(e.message || e).slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 160)); });
    page.on('dialog', (d) => { errors.push('dialog opened: ' + d.type()); d.dismiss().catch(() => {}); });
    await page.route('**/*', (r) => {
      const u = r.request().url();
      return (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) ? r.continue() : r.abort();
    });
    let clicked = 0;
    try {
      await page.goto('file://' + file, { waitUntil: 'load', timeout: 10000 });
      await page.waitForTimeout(300);
      const sel = 'button, [role="button"], [role="tab"], summary, a[href="#"], input[type="checkbox"], input[type="radio"], select, [tabindex="0"]';
      const count = Math.min(await page.locator(sel).count(), 30);
      for (let i = 0; i < count; i += 1) {
        try {
          const el = page.locator(sel).nth(i);
          if (await el.isVisible()) { await el.click({ timeout: 400 }); clicked += 1; }
        } catch (e) { /* covered, moved or gone: not an error in itself */ }
      }
      const fields = page.locator('input[type="text"], input:not([type]), input[type="search"], textarea');
      const fcount = Math.min(await fields.count(), 5);
      for (let i = 0; i < fcount; i += 1) {
        try { await fields.nth(i).fill('hello from the smoke test', { timeout: 400 }); await fields.nth(i).press('Enter', { timeout: 400 }); } catch (e) { /* hidden field */ }
      }
      for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Space', 'Enter', 'Escape']) {
        try { await page.keyboard.press(key); } catch (e) { /* ignore */ }
      }
      await page.mouse.move(200, 200);
      await page.mouse.move(600, 400, { steps: 5 });
      await page.mouse.click(450, 300).catch(() => {});
      await page.waitForTimeout(400);
      const uniq = [...new Set(errors)];
      if (uniq.length) { bad += 1; console.log(`${id}: ERRORS after ${clicked} clicks: ${uniq.slice(0, 4).join(' | ')}`); }
      else console.log(`${id}: ok (${clicked} clicks)`);
    } catch (e) {
      bad += 1;
      console.log(`${id}: FAILED ${String(e.message || e).slice(0, 140)}`);
    }
    await page.close();
  }
  await browser.close();
  console.log(`smoke: ${ids.length} checked, ${bad} with problems`);
  process.exit(bad ? 1 : 0);
})();
