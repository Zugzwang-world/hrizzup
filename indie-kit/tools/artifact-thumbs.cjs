// artifact-thumbs.cjs - makes the gallery's sprite sheets with Playwright's Chromium.
//
// Usage: node tools/artifact-thumbs.cjs <jobs.json>
//   (called by tools/build-artifact.mjs; you rarely run it by hand)
// jobs.json is [{out: "/abs/sheet-0.jpg", images: ["/abs/preview.jpg" or null, ...]}, ...].
// Each sheet is 1800x1600: 6 columns by 8 rows of 300x200 thumbnails, in order, JPEG quality 60.
// A null image (no preview.jpg) leaves a plain grey tile.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const COLS = 6, ROWS = 8, W = 300, H = 200;

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ik-sheet-'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: COLS * W, height: ROWS * H }, deviceScaleFactor: 1 });
  try {
    for (const job of jobs) {
      const tiles = job.images.map((img) => (img
        ? `<img src="${pathToFileURL(img).href}" width="${W}" height="${H}" alt="">`
        : '<span></span>')).join('');
      const html = `<!DOCTYPE html><html><head><style>
        html,body{margin:0;background:#8a8f98}
        .s{display:grid;grid-template-columns:repeat(${COLS},${W}px);grid-auto-rows:${H}px;width:${COLS * W}px;height:${ROWS * H}px}
        img{display:block;width:${W}px;height:${H}px;object-fit:cover}
        span{display:block;background:#8a8f98}
      </style></head><body><div class="s">${tiles}</div></body></html>`;
      const file = path.join(tmp, 'sheet.html');
      fs.writeFileSync(file, html);
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
      await page.screenshot({ path: job.out, type: 'jpeg', quality: 60, clip: { x: 0, y: 0, width: COLS * W, height: ROWS * H } });
      process.stdout.write('.');
    }
    process.stdout.write(`\n${jobs.length} sprite sheets written\n`);
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((err) => { console.error(err); process.exit(1); });
