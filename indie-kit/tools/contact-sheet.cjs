// Usage: node tools/contact-sheet.cjs <out.jpg> <category/slug> [...]
// Renders the given components' preview.jpg files as one labelled sheet (3 per row),
// so a reviewer can look at many demos in one picture.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [out, ...ids] = process.argv.slice(2);
  const root = path.resolve(__dirname, '..', 'components');
  const cells = ids.map((id) => {
    const p = path.join(root, id, 'preview.jpg');
    const src = fs.existsSync(p) ? 'file://' + p : '';
    return `<figure><img src="${src}" alt=""><figcaption>${id}</figcaption></figure>`;
  }).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#222;font:13px/1.2 monospace;color:#fff}
    main{display:grid;grid-template-columns:repeat(3,450px);gap:6px;padding:6px}
    figure{margin:0;background:#000} img{display:block;width:450px;height:300px;object-fit:cover;background:#400}
    figcaption{padding:3px 6px;background:#111}</style><main>${cells}</main>`;
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1374, height: 400 } });
  // A file: page may load file: images; a page set from a string may not.
  const tmp = path.join(require('os').tmpdir(), `ik-sheet-${process.pid}.html`);
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.screenshot({ path: out, type: 'jpeg', quality: 60, fullPage: true });
  await b.close();
  fs.unlinkSync(tmp);
})();
