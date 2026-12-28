import chromium from '@sparticuz/chromium';
import puppeteer, { type Browser, type HTTPRequest, type Page } from 'puppeteer-core';
import { currentEnvironment } from '@/lib/env.ts';
import { embedAnswer, embedFile } from '@/lib/studio/embed.ts';

/**
 * The camera: a quiet browser inside our own function that opens one page of ours and photographs it, or makes a PDF of it. It sees
 * what a person's phone would see, elements running included, so a still, a link's preview, what a person's AI looks at and a printed
 * flyer all come from the one drawing of a page.
 *
 * It opens nothing but our own address. An element's files come straight from where they lie, and any other address is refused, so
 * nothing on a page, and nothing an element does, can make our server ask somebody else for something.
 */

export type Shot = {
  /** An address of ours, `/print/…`. It says `data-ready` on its `<html>` when it may be photographed. */
  at: string;
  wide: number;
  tall: number;
  /** Real pixels for one of the page's. */
  sharp?: number;
  as: 'png' | 'webp' | 'jpeg' | 'pdf';
  /** Without the page's own ground: a thing cut out. */
  clear?: boolean;
  /** Only this part of the page (a selector), or all of its length. */
  only?: string;
  whole?: boolean;
};

/** How long each part took, in milliseconds. */
export type Took = { browser: number; page: number; ready: number; picture: number };
export type Picture = { bytes: Uint8Array; took: Took };

/** The page never said it was ready, or the browser couldn't be had. */
export class NoPicture extends Error {
  override name = 'NoPicture';
}

const READY_MS = 15_000;
const QUIET_MS = 60_000;
const AT_ONCE = 3;

/** What the package asks for to run anywhere, without what would take a page's own walls down. */
const UNWANTED =
  /^--(disable-web-security|allow-running-insecure-content|disable-site-isolation-trials|disable-print-preview)$/;

let kept: Promise<Browser> | null = null;
let quiet: ReturnType<typeof setTimeout> | undefined;

/** One browser for each running function, closed after a quiet minute, and started anew if it ever goes away by itself. */
function browser(): Promise<Browser> {
  kept ??= start().catch((error) => {
    kept = null;
    throw new NoPicture(`No browser: ${error instanceof Error ? error.message : 'unknown'}`);
  });
  return kept;
}

async function start(): Promise<Browser> {
  const onLinux = process.platform === 'linux';
  const found = await puppeteer.launch({
    ...(onLinux
      ? {
          executablePath: await chromium.executablePath(),
          args: chromium.args.filter((flag) => !UNWANTED.test(flag)),
        }
      : { channel: 'chrome' as const }),
    headless: 'shell',
  });
  found.once('disconnected', () => {
    kept = null;
  });
  return found;
}

let busy = 0;
const waiting: (() => void)[] = [];
async function turn<T>(work: () => Promise<T>): Promise<T> {
  if (busy >= AT_ONCE) await new Promise<void>((go) => waiting.push(go));
  busy++;
  clearTimeout(quiet);
  try {
    return await work();
  } finally {
    busy--;
    waiting.shift()?.();
    if (busy === 0) {
      quiet = setTimeout(() => {
        void kept?.then((one) => one.close()).catch(() => undefined);
        kept = null;
      }, QUIET_MS);
      quiet.unref?.();
    }
  }
}

/** `origin`: where this very deployment answers. */
export function photograph(shot: Shot, origin: string): Promise<Picture> {
  return turn(async () => {
    let last = performance.now();
    const lap = () => {
      const now = performance.now();
      const long = Math.round(now - last);
      last = now;
      return long;
    };
    const context = await (await browser()).createBrowserContext();
    const took = { browser: lap(), page: 0, ready: 0, picture: 0 };
    try {
      const page = await context.newPage();
      await page.setViewport({
        width: shot.wide,
        height: shot.tall,
        deviceScaleFactor: shot.sharp ?? 1,
      });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await onlyOurs(page, origin);
      const answer = await page.goto(new URL(shot.at, origin).href, {
        waitUntil: 'domcontentloaded',
        timeout: READY_MS,
      });
      if (!answer?.ok()) throw new NoPicture(`The page answered ${answer?.status() ?? 'nothing'}`);
      took.page = lap();
      await page.waitForSelector('html[data-ready]', { timeout: READY_MS });
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      took.ready = lap();
      const bytes = await take(page, shot);
      took.picture = lap();
      return { bytes, took };
    } catch (error) {
      if (error instanceof NoPicture) throw error;
      throw new NoPicture(error instanceof Error ? error.message : 'unknown');
    } finally {
      await context.close().catch(() => undefined);
    }
  });
}

async function take(page: Page, shot: Shot): Promise<Uint8Array> {
  if (shot.as === 'pdf') {
    return page.pdf({ preferCSSPageSize: true, printBackground: true });
  }
  const how = {
    type: shot.as,
    omitBackground: shot.clear === true,
    ...(shot.as === 'png' ? {} : { quality: 86 }),
  };
  if (shot.only === undefined) return page.screenshot({ ...how, fullPage: shot.whole === true });
  const part = await page.$(shot.only);
  if (!part) throw new NoPicture('That part is not on the page');
  return part.screenshot(how);
}

/** On a preview and on staging our own address stands behind a login; this header, for our own address only, lets us through. */
const doorkeeper = (): Record<string, string> => {
  const pass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  return pass && currentEnvironment() !== 'production'
    ? { 'x-vercel-protection-bypass': pass }
    : {};
};

/** Which of our own addresses a page to be photographed may ask for. */
const OURS = /^\/(_next\/static|_next\/image|files|print)\//;

async function onlyOurs(page: Page, origin: string): Promise<void> {
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    answer(request, origin).catch(() => request.abort('failed').catch(() => undefined));
  });
}

async function answer(request: HTTPRequest, origin: string): Promise<void> {
  const url = new URL(request.url());
  if (url.protocol === 'data:' || url.protocol === 'blob:') return request.continue();
  if (url.origin !== origin) return request.abort('blockedbyclient');
  if (url.pathname.startsWith('/embed/')) {
    const file = await embedFile(url.pathname.slice('/embed/'.length).split('/'));
    const range = request.headers().range ?? null;
    const found = await embedAnswer(file, { origin, range });
    return request.respond({
      status: found.status,
      headers: Object.fromEntries(found.headers),
      body: new Uint8Array(await found.arrayBuffer()),
    });
  }
  const first = request.isNavigationRequest() && request.frame()?.parentFrame() === null;
  if (!first && !OURS.test(url.pathname)) return request.abort('blockedbyclient');
  return request.continue({ headers: { ...request.headers(), ...doorkeeper() } });
}
