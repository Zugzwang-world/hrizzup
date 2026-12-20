import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import lighthouse, { type Flags } from 'lighthouse';
import puppeteer, { type Browser, type Page as Tab } from 'puppeteer-core';
import { budgets, type Page, pagesIn } from './pages.ts';
import {
  compareRuns,
  comparisonMarkdown,
  comparisonRecord,
  contrastOf,
  describeWarning,
  type FirstVisit,
  joinResults,
  judge,
  type LighthouseResult,
  longTasks,
  metricsFromLighthouse,
  overBudgetRuns,
  type PageReport,
  pagePasses,
  parseAllowances,
  parsePart,
  partOf,
  RUNS,
  type RunMetrics,
  runDetail,
  runNumbers,
  summarize,
  type WebsiteResult,
  websiteMarkdown,
} from './speed.ts';
import { BYPASS_COOKIE, bypassCookieValue } from './support/bypass.ts';
import { SHOW_ALL_SCRIPT } from './support/draws-later.ts';

/**
 * The speed check (PLAN.md step 1.5, blueprint section 14): every page in `pages.ts`, measured
 * with Lighthouse's mobile preset (a mid-range Android phone on slow 4G) as the median of 5
 * runs, against its budget, plus Lighthouse's contrast audit in the light and the dark colour
 * scheme. It counts everything a page downloads, other sites' scripts and embeds included. A page whose slots draw later
 * (`content-visibility: auto`, docs/design/pages-speed.md) is measured as served, so its busy time is the reader's, and its text is
 * audited with every slot drawn: the contrast runs carry the checks' sheet (support/draws-later.ts), and a page that draws later
 * also gets a whole-page contrast run in the light scheme.
 *
 *   node e2e/speed-check.ts               # this Mac's website, http://localhost:3000
 *   node e2e/speed-check.ts --self-test   # proves it counts other sites' code and embeds
 *
 * Settings, all optional: BASE_URL (a preview, in CI), VERCEL_AUTOMATION_BYPASS_SECRET (for a
 * protected deployment), CHROME_PATH, SPEED_RUNS (default 5) and SPEED_OUT (where the results
 * and each page's Lighthouse report go; default `speed-results`).
 *
 * The trial that runs beside the one-machine check (the Speed check on three machines,
 * .github/workflows/checks.yml) uses more of the same file. With SPEED_PART=2/3 a
 * machine measures only its share of the pages (every third page, from the second), after the
 * same uncounted warm-up on the first page; it writes its results and reports what is over a
 * budget, but never fails on it: the joining step judges. `--join <out> <folder>...
 * [--report-only]` puts the parts' website.json files back together in the page list's order
 * and judges them as the one-machine check does (`--report-only`: without failing). `--compare
 * <one-machine website.json> <joined website.json> <out>` writes comparison.json and
 * comparison.md, the page-by-page answer to "did three machines measure what one did?"
 * (COMMIT and PR_NUMBER go in the record). `--join` and `--compare` run no browser.
 *
 * Protected deployments: the bypass secret goes to our own address once, for Vercel's bypass
 * cookie, and Lighthouse runs with only that cookie (support/bypass.ts), so the secret never
 * reaches the other sites a page loads (such as X's embeds).
 */

const out = process.env.SPEED_OUT ?? 'speed-results';

function chromePath(): string {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (process.platform === 'darwin') {
    return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  }
  return '/usr/bin/google-chrome';
}

/** Which environment the address is (from its /api/health), so absent pages are skipped. */
async function environmentOf(base: string, headers: Record<string, string>): Promise<string> {
  const response = await fetch(new URL('/api/health', base), { headers, redirect: 'manual' });
  if (response.status !== 200 && response.status !== 503) {
    throw new Error(`${base}/api/health answered ${response.status}; is the address right?`);
  }
  return ((await response.json()) as { environment: string }).environment;
}

/**
 * The browser the check measures with. `--disable-field-trial-config` turns off Chromium's field-trial *testing* config, which Chrome
 * for Testing applies and Google Chrome (the runner's and the founder's Mac's) doesn't: one of its trials styled and laid out the
 * whole page about 1.3 s after load, inside Lighthouse's window, which about doubled a local run's busy time (design, section 2.1).
 * Where the browser has no testing config the switch changes nothing.
 */
async function openBrowser(): Promise<{ browser: Browser; tab: Tab }> {
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: ['--no-first-run', '--no-default-browser-check', '--disable-field-trial-config'],
  });
  return { browser, tab: await browser.newPage() };
}

/** One Lighthouse run in the given tab, with Lighthouse's default (mobile) settings. */
async function lighthouseRun(
  tab: Tab,
  url: string,
  flags: Flags,
): Promise<{ lhr: LighthouseResult; report: string }> {
  const result = await lighthouse(
    url,
    { logLevel: 'error', output: 'html', ...flags },
    undefined,
    tab,
  );
  if (!result) throw new Error(`Lighthouse returned nothing for ${url}`);
  return { lhr: result.lhr as unknown as LighthouseResult, report: String(result.report) };
}

async function colourScheme(tab: Tab, scheme: 'light' | 'dark') {
  await tab.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
}

/** Serves `server` on a free port of this machine and returns the port. */
function listen(server: Server, host: string): Promise<number> {
  return new Promise((resolve) =>
    server.listen(0, host, () => resolve((server.address() as AddressInfo).port)),
  );
}

/** The 404 page answers 404 on purpose; Lighthouse refuses that unless told. */
const ignoresStatus = (page: Page) => (page.status ?? 200) >= 400;

/**
 * One run of the site's first page comes first, not counted, so every measured run is the same
 * kind of visit. A browser opened just now starts itself on its first page (its fonts,
 * Lighthouse's own first trace: a 927 ms task in the self-test's cold browser), and the site's
 * first visit compiles React's and Next.js's own code from cold (a 496 ms task in Next.js's main
 * script), which every later page and run of a check gets warm. Both fell on whichever page went
 * first, the home page: single runs of 266 to 1176 ms against its usual 85, from the same code.
 * The pages' own work is still measured in every run, and the code's size against its budget.
 */
async function warmUp(tab: Tab, base: string, page: Page): Promise<FirstVisit> {
  const started = Date.now();
  const { lhr } = await lighthouseRun(tab, new URL(page.path, base).href, {
    onlyCategories: ['performance'],
    ignoreStatusCode: ignoresStatus(page),
  });
  const busy = lhr.audits['total-blocking-time']?.numericValue ?? 0;
  console.log(
    `  warm-up, ${page.path}, not counted (${((Date.now() - started) / 1000).toFixed(1)} s): ` +
      `busy ${Math.round(busy)} ms; ${runDetail(lhr)}`,
  );
  const load = lhr.audits['largest-contentful-paint']?.numericValue ?? 0;
  return { path: page.path, busyMs: Math.round(busy), loadMs: Math.round(load) };
}

/** One page's measured runs, in the light scheme, and what they add up to. */
type PageRuns = {
  page: Page;
  url: string;
  results: { metrics: RunMetrics; report: string }[];
  /** Whether the page draws parts of itself later (`content-visibility: auto`), read from the last performance run. */
  drawsLater: boolean;
};

/**
 * Measures one page: `runs` full runs in the light scheme. Each run's numbers go in the log, so
 * any page's spread can be read back from a check; a run over a budget also gets its long tasks
 * there and its own Lighthouse report next to the median run's.
 */
async function measureRuns(tab: Tab, base: string, page: Page, runs: number): Promise<PageRuns> {
  const url = new URL(page.path, base).href;
  const budget = budgets[page.budget];
  const results: PageRuns['results'] = [];
  let last: LighthouseResult | undefined;
  await colourScheme(tab, 'light');
  for (let run = 1; run <= runs; run++) {
    const started = Date.now();
    const { lhr, report } = await lighthouseRun(tab, url, {
      onlyCategories: ['performance', 'accessibility'],
      ignoreStatusCode: ignoresStatus(page),
    });
    const metrics = metricsFromLighthouse(lhr, url);
    last = lhr;
    results.push({ metrics, report });
    console.log(
      `  ${page.path}: run ${run} of ${runs} (${((Date.now() - started) / 1000).toFixed(1)} s): ` +
        `busy ${Math.round(metrics.blockingMs)} ms, load ${(metrics.loadMs / 1000).toFixed(2)} s, ` +
        `shift ${metrics.layoutShift.toFixed(3)}; ${runDetail(lhr)}`,
    );
    if (overBudgetRuns([metrics], budget).length > 0) {
      console.log(`    over a budget; ${longTasks(lhr, base)}`);
      await mkdir(join(out, 'reports'), { recursive: true });
      await writeFile(join(out, 'reports', `${page.name}-run-${run}.html`), report);
    }
  }
  const drawsLater = last ? await drawsLaterIn(tab, page, last) : false;
  return { page, url, results, drawsLater };
}

/**
 * Whether the page the last performance run left in the tab draws parts of itself later: any element computes
 * `content-visibility: auto`. Lighthouse leaves the page it measured in the tab, but that is checked, never assumed: the tab's own
 * address must be the run's final one.
 */
async function drawsLaterIn(tab: Tab, page: Page, lhr: LighthouseResult): Promise<boolean> {
  if (!(await holdsPage(tab, lhr))) {
    throw new Error(`the tab no longer holds ${page.path}, so drawing later can't be detected`);
  }
  return tab.evaluate(() =>
    [...document.querySelectorAll('*')].some(
      (element) => getComputedStyle(element).contentVisibility === 'auto',
    ),
  );
}

/** Whether the tab still holds the page Lighthouse's run ended on. */
async function holdsPage(tab: Tab, lhr: LighthouseResult): Promise<boolean> {
  const held = await tab.evaluate(() => location.href);
  return new URL(held).href === new URL(lhr.finalDisplayedUrl).href;
}

/**
 * The contrast audit once more, in one colour scheme, with every part of the page drawn: the checks' sheet
 * (support/draws-later.ts) goes on every document the tab opens during the run, so text in a slot drawn later is audited, which the
 * performance runs (measured as served, never with the sheet) can't do. Takes the dark scheme's run, and, for a page that draws
 * later, the light scheme's whole-page run.
 */
async function contrastRun(tab: Tab, measured: PageRuns, scheme: 'light' | 'dark') {
  const started = Date.now();
  await colourScheme(tab, scheme);
  const sheet = await tab.evaluateOnNewDocument(SHOW_ALL_SCRIPT);
  try {
    const { lhr } = await lighthouseRun(tab, measured.url, {
      onlyAudits: ['color-contrast'],
      ignoreStatusCode: ignoresStatus(measured.page),
    });
    const applied = await tab.evaluate(
      (wanted) => matchMedia(`(prefers-color-scheme: ${wanted})`).matches,
      scheme,
    );
    if (!applied) {
      throw new Error(
        `The ${scheme} colour scheme was not applied, so ${scheme} text went unchecked`,
      );
    }
    if (!(await holdsPage(tab, lhr))) {
      throw new Error(
        `the tab no longer holds ${measured.page.path}, so whether every part was drawn can't be told`,
      );
    }
    const stillSkipped = await tab.evaluate(() =>
      [...document.querySelectorAll('*')].some(
        (element) => getComputedStyle(element).contentVisibility === 'auto',
      ),
    );
    if (stillSkipped) {
      throw new Error(
        `Parts of ${measured.page.path} still draw later, so the whole page wasn't audited for contrast`,
      );
    }
    console.log(
      `  ${measured.page.path}: contrast in the ${scheme} scheme${scheme === 'light' ? ', whole page' : ''} ` +
        `(${((Date.now() - started) / 1000).toFixed(1)} s)`,
    );
    return contrastOf(lhr, measured.url);
  } finally {
    await tab.removeScriptToEvaluateOnNewDocument(sheet.identifier);
    await colourScheme(tab, 'light');
  }
}

/** What a page's contrast runs found, for its report. */
type Contrast = { passes: boolean; problems: string[] };

/**
 * A page's report from its measured runs and its contrast runs: the dark scheme's, and for a page that draws later the light
 * scheme's whole-page run too. The light verdict needs both the performance runs' majority (the page as served) and the whole-page run.
 */
async function pageReport(
  measured: PageRuns,
  dark: Contrast,
  wholePageLight?: Contrast,
): Promise<PageReport> {
  const { page, results } = measured;
  const summary = summarize(results.map((r) => r.metrics));
  // Keep the Lighthouse report of the run closest to the median load time.
  const closest = results.reduce((best, r) =>
    Math.abs(r.metrics.loadMs - summary.loadMs) < Math.abs(best.metrics.loadMs - summary.loadMs)
      ? r
      : best,
  );
  await mkdir(join(out, 'reports'), { recursive: true });
  await writeFile(join(out, 'reports', `${page.name}.html`), closest.report);

  const budget = budgets[page.budget];
  return {
    name: page.name,
    path: page.path,
    verdicts: judge(summary, budget),
    contrast: {
      light: wholePageLight
        ? summary.contrastPasses && wholePageLight.passes
        : summary.contrastPasses,
      lightAsServed: summary.contrastPasses,
      dark: dark.passes,
      problems: [
        ...summary.contrastProblems,
        ...(wholePageLight?.problems ?? []).map((p) => `whole page: ${p}`),
        ...dark.problems.map((p) => `dark scheme: ${p}`),
      ],
    },
    otherSitesBytes: summary.otherSitesBytes,
    requests: summary.requests,
    warnings: overBudgetRuns(
      results.map((r) => r.metrics),
      budget,
    ),
    runs: results.map((r) => runNumbers(r.metrics)),
  };
}

/** One page's contrast runs, then its report: the dark scheme's, then the light whole-page run when the page draws later. */
async function reportOf(tab: Tab, measured: PageRuns): Promise<PageReport> {
  const dark = await contrastRun(tab, measured, 'dark');
  const wholePageLight = measured.drawsLater
    ? await contrastRun(tab, measured, 'light')
    : undefined;
  return pageReport(measured, dark, wholePageLight);
}

/** Measures one page, then its contrast runs straight after (the self-test's way). */
async function measurePage(tab: Tab, base: string, page: Page, runs: number): Promise<PageReport> {
  return reportOf(tab, await measureRuns(tab, base, page, runs));
}

async function main() {
  const base = process.env.BASE_URL ?? 'http://localhost:3000';
  const runs = Number(process.env.SPEED_RUNS ?? RUNS);
  const part = parsePart(process.env.SPEED_PART);
  const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const headers: Record<string, string> = secret ? { 'x-vercel-protection-bypass': secret } : {};
  const environment = await environmentOf(base, headers);
  console.log(`Speed check on ${base} (${environment}): ${runs} runs a page, mobile preset`);

  const { browser, tab } = await openBrowser();
  const reports: PageReport[] = [];
  let firstVisit: FirstVisit | undefined;
  try {
    if (secret) {
      await browser.setCookie({
        name: BYPASS_COOKIE,
        value: await bypassCookieValue(base, secret),
        domain: new URL(base).hostname,
        path: '/',
        secure: true,
        httpOnly: true,
      });
    }
    const pages = pagesIn(environment);
    // Every machine of the trial warms up on the whole list's first page, as the one-machine check
    // does; only then does it keep to its own share of the pages.
    if (pages[0]) firstVisit = await warmUp(tab, base, pages[0]);
    const mine = part ? partOf(pages, part) : pages;
    if (part) {
      console.log(`  part ${part.index} of ${part.of}: ${mine.length} of ${pages.length} pages`);
    }
    // Every page's measured runs first, then every page's contrast runs (the dark scheme's, and the light scheme's whole-page run for a
    // page that draws later): a contrast run isn't traced, and the run straight after one, a page's first, was the one over its
    // budget (the console's pages at 231 to 275 ms, against their usual 75).
    const measured: PageRuns[] = [];
    for (const page of mine) measured.push(await measureRuns(tab, base, page, runs));
    for (const pageRuns of measured) reports.push(await reportOf(tab, pageRuns));
  } finally {
    await browser.close();
  }

  const failing = reports.filter((report) => !pagePasses(report));
  const markdown = websiteMarkdown(reports, runs, firstVisit);
  await mkdir(out, { recursive: true });
  await writeFile(join(out, 'website.md'), `${markdown}\n`);
  // A part's file also says which share it is and how its browser's cold first visit went, for the
  // joining step; a one-machine run's file is what it always was.
  const result: WebsiteResult = {
    base,
    environment,
    runs,
    reports,
    ...(part ? { part: `${part.index}/${part.of}`, firstVisit } : {}),
  };
  await writeFile(join(out, 'website.json'), `${JSON.stringify(result, null, 2)}\n`);
  console.log(`\n${markdown}\n`);
  // Each single run over a budget as a GitHub warning on the check: it shows on the pull request
  // and in the run's summary, and never fails the check (only the medians above can). A part of
  // the trial leaves that to the one-machine check, so a warning is never counted twice.
  if (!part) {
    for (const report of reports) {
      for (const warning of report.warnings) {
        console.log(
          `::warning title=Speed check: one run over a budget::${describeWarning(report.path, warning)}`,
        );
      }
    }
  }
  if (failing.length > 0) {
    const over = failing.map((r) => r.path).join(', ');
    if (part) {
      // The joining step judges all the parts together, and the comparison needs a verdict that
      // flips to be seen, so a part reports what is over a budget and carries on.
      console.log(`Over budget on this part's pages, reported only: ${over}`);
    } else {
      console.error(`Over budget: ${over}`);
      process.exit(1);
    }
  }
}

/** The arguments after `flag` that aren't flags themselves. */
function after(args: string[], flag: string): string[] {
  const at = args.indexOf(flag);
  return args.slice(at + 1).filter((argument) => !argument.startsWith('--'));
}

async function readResult(file: string): Promise<WebsiteResult> {
  const result = JSON.parse(await readFile(file, 'utf8')) as WebsiteResult;
  if (!Array.isArray(result?.reports)) throw new Error(`${file} isn't a speed check's results`);
  return result;
}

/**
 * `--join <out> <folder>... [--report-only]`: the trial's parts' results as one machine's, judged
 * as the one-machine check judges them. No browser, so no machine to wait for.
 */
async function joinMode(args: string[]) {
  const [outDir, ...folders] = after(args, '--join');
  if (!outDir || folders.length === 0) {
    throw new Error('Usage: speed-check.ts --join <out> <part folder>... [--report-only]');
  }
  const parts = await Promise.all(
    folders.map((folder) => readResult(join(folder, 'website.json'))),
  );
  const environment = parts[0]?.environment;
  const joined = joinResults(
    parts,
    pagesIn(environment).map((page) => page.path),
  );
  const markdown = websiteMarkdown(joined.reports, joined.runs, joined.firstVisit);
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'website.md'), `${markdown}\n`);
  // The same shape a one-machine run writes, so the comparison reads both alike.
  const whole: WebsiteResult = {
    base: joined.base,
    environment: joined.environment,
    runs: joined.runs,
    reports: joined.reports,
  };
  await writeFile(join(outDir, 'website.json'), `${JSON.stringify(whole, null, 2)}\n`);
  console.log(`${markdown}\n`);
  const failing = joined.reports.filter((report) => !pagePasses(report));
  if (failing.length > 0) {
    const over = failing.map((r) => r.path).join(', ');
    if (args.includes('--report-only')) {
      console.log(`Over budget, reported only: ${over}`);
    } else {
      console.error(`Over budget: ${over}`);
      process.exit(1);
    }
  }
}

/**
 * `--compare <one-machine website.json> <joined website.json> <out>`: whether three machines
 * measured what one did, each page's medians within that page's allowance
 * (`speed-allowances.json`, worked out from real checks of the same code). Never fails on a
 * difference: the answer is recorded and counted.
 */
async function compareMode(args: string[]) {
  const [oneFile, threeFile, outDir] = after(args, '--compare');
  if (!oneFile || !threeFile || !outDir) {
    throw new Error('Usage: speed-check.ts --compare <one-machine json> <joined json> <out>');
  }
  const [one, three, allowances] = await Promise.all([
    readResult(oneFile),
    readResult(threeFile),
    readFile(join(import.meta.dirname, 'speed-allowances.json'), 'utf8').then(parseAllowances),
  ]);
  const comparison = compareRuns(one.reports, three.reports, allowances);
  const pr = Number(process.env.PR_NUMBER);
  const record = comparisonRecord(
    comparison,
    process.env.COMMIT ?? '',
    Number.isInteger(pr) && pr > 0 ? pr : null,
  );
  const markdown = comparisonMarkdown(comparison);
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, 'comparison.json'), `${JSON.stringify(record, null, 2)}\n`);
  await writeFile(join(outDir, 'comparison.md'), `${markdown}\n`);
  console.log(`${markdown}\n`);
}

/**
 * The self-test's second page: a part drawn later, with text too faint to read in each scheme in it. The faint text sits where the
 * next part's placeholder lies (its part is 12rem tall against a 10rem placeholder), so the audit of the page as served can't find
 * its background and passes it, as it did the blog list's and the moon's texts.
 */
const LATER_PAGE = `<!doctype html><html lang="en"><head>
  <meta name="viewport" content="width=device-width"><title>Self-test, drawn later</title>
  <style>
    body { background: #fff; color: #111; }
    .later { content-visibility: auto; contain-intrinsic-block-size: auto 10rem; }
    .faint { color: #c8c8c8; }
    @media (prefers-color-scheme: dark) {
      body { background: #000; color: #eee; }
      .faint { color: #222; }
    }
  </style></head><body>
  <h1>A page that draws its parts later</h1>
  <div style="height: 6000px"></div>
  <section class="later"><div style="height: 12rem"></div><p class="faint">Too faint to read, in a part drawn later</p></section>
  <section class="later"><p>The next part</p></section>
  </body></html>`;

/**
 * Proves the check counts what it must. A page on one local address loads a script from a
 * second address and an iframe from it (as an embedded post would), and the iframe loads its
 * own script; the page also has text too faint to read in each colour scheme. The check must
 * count both scripts as code and as other sites' downloads, and fail contrast in both schemes.
 *
 * A second page, `/later` (docs/design/pages-speed.md, section 6.3, T26), draws a part of itself later (`content-visibility: auto`),
 * and the faint text sits in that part, where the next part's placeholder lies: the spot the blog list's and the moon's texts
 * escaped the audit in. The performance run measures the page as served and passes the faint text (`lightAsServed`); the
 * whole-page light run and the dark run, which draw every part, must both catch it.
 */
async function selfTest() {
  const filler = (kb: number) => `/*${'x'.repeat(kb * 1024)}*/`;
  const embed = createServer((request, response) => {
    const scripts: Record<string, string> = {
      '/widget.js': `${filler(60)}document.title += '';`,
      '/frame.js': `${filler(50)}document.body.dataset.embed = 'ready';`,
    };
    const script = scripts[request.url ?? ''];
    response.writeHead(200, { 'content-type': script ? 'text/javascript' : 'text/html' });
    response.end(
      script ?? '<!doctype html><p>An embedded post</p><script src="/frame.js"></script>',
    );
  });
  const embedPort = await listen(embed, '127.0.0.1');
  const site = createServer((request, response) => {
    response.writeHead(200, { 'content-type': 'text/html' });
    if (request.url === '/later') {
      response.end(LATER_PAGE);
      return;
    }
    response.end(`<!doctype html><html lang="en"><head>
      <meta name="viewport" content="width=device-width"><title>Self-test</title>
      <style>
        .faint-light { color: #c8c8c8; background: #fff; }
        .faint-dark { color: #222; background: #fff; }
        @media (prefers-color-scheme: dark) {
          body { background: #000; color: #fff; }
          .faint-light { color: #fff; background: #000; }
          .faint-dark { color: #222; background: #000; }
        }
      </style></head><body>
      <h1>A page with an embed</h1>
      <p class="faint-light">Too faint to read in the light scheme</p>
      <p class="faint-dark">Too faint to read in the dark scheme</p>
      <script src="http://127.0.0.1:${embedPort}/widget.js"></script>
      <iframe title="An embedded post" src="http://127.0.0.1:${embedPort}/post"></iframe>
      </body></html>`);
  });
  const sitePort = await listen(site, 'localhost');
  const { browser, tab } = await openBrowser();
  try {
    const report = await measurePage(
      tab,
      `http://localhost:${sitePort}`,
      { route: '/', name: 'self-test', path: '/', budget: 'standard' },
      1,
    );
    const later = await measurePage(
      tab,
      `http://localhost:${sitePort}`,
      { route: '/later', name: 'self-test-later', path: '/later', budget: 'standard' },
      1,
    );
    const codeKB = Number.parseFloat(report.verdicts.find((v) => v.label === 'Code')?.value ?? '');
    const problems = [
      !(codeKB >= 110) && `counted ${codeKB} KB of code instead of both scripts (110 KB or more)`,
      report.otherSitesBytes < 110 * 1024 && "didn't count the other address's downloads",
      report.contrast.light && "didn't flag the faint text in the light scheme",
      report.contrast.dark && "didn't flag the faint text in the dark scheme",
      // The page that draws a part later: measured as served (the performance run passes it), caught once every part is drawn.
      later.contrast.lightAsServed !== true &&
        'flagged the faint text in the performance run of the page that draws later, so it did not measure the page as served',
      later.contrast.light &&
        "didn't flag the faint text in the part drawn later, in the whole-page light run",
      later.contrast.dark &&
        "didn't flag the faint text in the part drawn later, in the dark scheme",
    ].filter(Boolean);
    if (problems.length > 0) {
      console.error(`Self-test failed: the check ${problems.join('; ')}.`);
      process.exit(1);
    }
    console.log(
      `Self-test passed: ${codeKB} KB of code counted (the page's and the embed's scripts), ` +
        "other sites' downloads counted, faint text flagged in both colour schemes, and faint text in a part drawn later " +
        'missed as served and caught in the whole-page light run and the dark run.',
    );
  } finally {
    await browser.close();
    site.close();
    embed.close();
  }
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) await selfTest();
else if (args.includes('--join')) await joinMode(args);
else if (args.includes('--compare')) await compareMode(args);
else await main();
