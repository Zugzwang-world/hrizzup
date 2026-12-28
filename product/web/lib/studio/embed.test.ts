import { fileOf } from '@hrizzup/shelf/files';
import { buildCustomRoute } from 'next/dist/lib/build-custom-route.js';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { GET, HEAD, OPTIONS } from '@/app/embed/[...at]/route.ts';
import { framesFrom, framesOnPreview } from '@/lib/players.ts';
import { memoryStorage } from '@/lib/social/media/memory-storage.ts';
import config from '../../next.config.ts';
import { embedAnswer, embedFile, originFor, shelfKey } from './embed.ts';
import { inBucket } from './objects.ts';
import { policyFor, typeOf } from './sealed.ts';

afterEach(() => vi.unstubAllEnvs());

const AT = ['small', 'eleven-left', '1'];
const origin = 'https://staging.hrizzup.com';
const SEALED = "default-src 'none'; sandbox";

/** Storage that holds this file, with these bytes instead of its own. */
async function holding(path: string, bytes: Uint8Array) {
  const [, , sha256 = ''] = (await fileOf('small/eleven-left@1', path)) ?? [];
  const storage = memoryStorage();
  await storage.putMedia(shelfKey(sha256), bytes, 'application/octet-stream');
  return { file: await embedFile([...AT, ...path.split('/')]), store: inBucket(storage), storage };
}

describe('an address on /embed', () => {
  it('means a file only if the records have exactly this', async () => {
    expect(await embedFile([...AT, 'pic', 'wall.webp'])).toMatchObject({
      key: 'small/eleven-left',
      version: 1,
      path: 'pic/wall.webp',
      type: 'image/webp',
    });
    expect(await embedFile(['kit', 'small', '1', 'small.js'])).toMatchObject({ key: 'kit/small' });
    for (const at of [
      AT,
      ['small', 'eleven-left', '01', 'index.html'],
      ['small', 'eleven-left', '2', 'index.html'],
      ['small', 'eleven-left', 'latest', 'index.html'],
      ['Small', 'eleven-left', '1', 'index.html'],
      ['small', 'eleven-left', '1', 'Index.html'],
      ['small', 'eleven-left', '1', ''],
      ['small', 'eleven-left', '1', '..', '1', 'index.html'],
      ['small', 'eleven-left', '1', 'pic/../index.html'],
      ['small', 'nothing', '1', 'index.html'],
      ['constructor', 'prototype', '1', 'index.html'],
      [],
    ]) {
      expect(await embedFile(at), at.join('/')).toBeNull();
    }
    expect(typeOf('a.exe')).toBeUndefined();
    expect(typeOf('constructor')).toBeUndefined();
  });
});

describe('the answer', () => {
  it('for a page is sealed by a policy that names its own folder and never `self`', async () => {
    const { file, store } = await holding('index.html', new TextEncoder().encode('<h1>Bread'));
    const answer = await embedAnswer(file, { origin }, store);
    expect(await answer.text()).toBe('<h1>Bread');
    const policy = answer.headers.get('content-security-policy') ?? '';
    expect(policy).toMatch(/^sandbox allow-scripts /);
    expect(policy).toContain(`script-src ${origin}/embed/small/eleven-left/1/ `);
    expect(policy).toContain(`connect-src ${origin}/embed/small/eleven-left/1/ ${origin}/files/ `);
    expect(policy).toContain(`frame-ancestors ${origin};`);
    expect(policy).not.toMatch(/'self'|allow-same-origin|https:[ ;]|\*/);
    // Nothing of ours but elements and files can be asked for.
    for (const [, path] of policy.matchAll(/https:\/\/[^/ ;]+(\/[^ ;]*)/g)) {
      expect(path).toMatch(/^\/(embed\/small\/eleven-left\/1|embed\/kit|files)\/$/);
    }
  });

  it('for everything else can do nothing at all', async () => {
    const { file, store } = await holding('pic/wall.webp', Uint8Array.of(1, 2, 3, 4));
    const answer = await embedAnswer(file, { origin }, store);
    expect(Object.fromEntries(answer.headers)).toEqual({
      'accept-ranges': 'bytes',
      'access-control-allow-headers': 'Range',
      'access-control-allow-origin': '*',
      'access-control-expose-headers': 'Content-Range, Content-Length',
      'cache-control': 'public, max-age=31536000, immutable',
      'content-length': '4',
      'content-security-policy': SEALED,
      'content-type': 'image/webp',
      'cross-origin-resource-policy': 'cross-origin',
      'vercel-cache-tag': 'embed:small/eleven-left/1',
      'vercel-cdn-cache-control': 'max-age=31536000',
    });
  });

  it('for a piece is never kept at the edge, nor is a sound', async () => {
    const { file, store } = await holding('snd/marker.mp3', Uint8Array.of(1, 2, 3, 4));
    const piece = await embedAnswer(file, { origin, range: 'bytes=0-1' }, store);
    expect(piece.status).toBe(206);
    expect(piece.headers.get('content-range')).toBe('bytes 0-1/4');
    expect(piece.headers.get('content-length')).toBe('2');
    expect(piece.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable, no-transform',
    );
    const whole = await embedAnswer(file, { origin }, store);
    expect(whole.headers.get('content-type')).toBe('audio/mpeg');
    const outside = await embedAnswer(file, { origin, range: 'bytes=4-' }, store);
    expect(outside.status).toBe(416);
    expect(outside.headers.get('content-range')).toBe('bytes */4');
    expect(outside.headers.get('cache-control')).toBe('no-store');
    for (const one of [piece, whole, outside]) {
      expect(one.headers.has('vercel-cdn-cache-control')).toBe(false);
      expect(one.headers.has('vercel-cache-tag')).toBe(false);
    }
  });

  it('for what is not there, or not sent yet, is never kept', async () => {
    const { file, store, storage } = await holding('pic/wall.webp', Uint8Array.of(1));
    storage.media.clear();
    for (const answer of [
      await embedAnswer(null, { origin }, store),
      await embedAnswer(file, { origin }, store),
    ]) {
      expect(answer.status).toBe(404);
      expect(answer.headers.get('cache-control')).toBe('no-store');
      expect(answer.headers.get('content-security-policy')).toBe(SEALED);
    }
    storage.fail.add('openMedia');
    expect((await embedAnswer(file, { origin }, store)).status).toBe(503);
  });

  it('to HEAD comes from the record alone', async () => {
    const file = await embedFile([...AT, 'pic', 'wall.webp']);
    const store = inBucket(memoryStorage());
    const answer = await embedAnswer(file, { origin, withBody: false }, store);
    expect(answer.status).toBe(200);
    expect(answer.headers.get('content-length')).toBe(String(file?.bytes));
    expect(answer.body).toBeNull();
  });

  it('is nothing on production, before anything is read', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_TARGET_ENV', 'production');
    const never = {
      get params(): Promise<{ at: string[] }> {
        throw new Error('The address was read');
      },
    };
    const request = new Request('https://hrizzup.com/embed/small/eleven-left/1/index.html');
    for (const answer of [await GET(request, never), await HEAD(request, never), OPTIONS()]) {
      expect(answer.status).toBe(404);
      expect(answer.body).toBeNull();
    }
  });

  it('lets a sealed frame ask first', () => {
    const answer = OPTIONS();
    expect(answer.status).toBe(204);
    expect(answer.headers.get('access-control-allow-origin')).toBe('*');
    expect(answer.headers.get('access-control-allow-headers')).toBe('Range');
  });
});

describe('the origin in the policy', () => {
  const preview = {
    VERCEL: '1',
    VERCEL_TARGET_ENV: 'preview',
    VERCEL_URL: 'hrizzup-abc.vercel.app',
    VERCEL_BRANCH_URL: 'hrizzup-git-x.vercel.app',
  };
  const staging = { ...preview, VERCEL_TARGET_ENV: 'staging' };
  it.each([
    [null, staging, origin],
    ['staging.hrizzup.com', staging, origin],
    ['evil.example', staging, origin],
    ['staging.hrizzup.com.evil.example', staging, origin],
    ['localhost:3000', staging, origin],
    ['hrizzup-git-x.vercel.app', preview, 'https://hrizzup-git-x.vercel.app'],
    ['hrizzup-abc.vercel.app', preview, 'https://hrizzup-abc.vercel.app'],
    ['evil.example', preview, 'https://hrizzup-abc.vercel.app'],
    ['127.0.0.1:4100', {}, 'http://127.0.0.1:4100'],
    ['localhost:3005', {}, 'http://localhost:3005'],
    ["localhost:3000; script-src 'unsafe-inline'", {}, 'http://localhost:3000'],
  ])('asked as %s', (host, env, is) => {
    expect(originFor(host, env)).toBe(is);
  });
});

describe('the headers every address gets', () => {
  type Rules = Awaited<ReturnType<NonNullable<typeof config.headers>>>;
  let rules: Rules = [];
  beforeAll(async () => {
    rules = (await config.headers?.()) ?? [];
  });
  /** As Next.js does it: in order, a later header of the same name in the earlier one's place. */
  const headersOf = (path: string) => {
    const found = new Map<string, string>();
    for (const rule of rules) {
      const { regex } = buildCustomRoute('header', rule);
      if (!new RegExp(regex, 'i').test(path)) continue;
      for (const { key, value } of rule.headers) found.set(key, value);
    }
    return found;
  };
  const NAMED = ['/link/abc', '/gift/abc', '/meet/abc', '/link/abc/recipes'];
  const FILES = ['/embed/small/eleven-left/1/index.html', '/files/f_1/320'];

  it('a page of ours stands in no frame, and its frames lead nowhere else', () => {
    for (const path of ['/', '/mali', '/studio', '/embed', '/embedded', '/embed%2Fa', ...NAMED]) {
      expect(headersOf(path).get('X-Frame-Options'), path).toBe('DENY');
      expect(headersOf(path).get('Content-Security-Policy'), path).toBe(framesFrom);
      expect(headersOf(path).get('X-Content-Type-Options'), path).toBe('nosniff');
    }
  });

  it("only a preview's pages may also hold Vercel's own toolbar", async () => {
    vi.stubEnv('VERCEL', '1');
    for (const [name, policy] of [
      ['preview', framesOnPreview],
      ['staging', framesFrom],
      ['production', framesFrom],
    ] as const) {
      vi.stubEnv('VERCEL_TARGET_ENV', name);
      const all = ((await config.headers?.()) ?? []).flatMap((rule) => rule.headers);
      const found = all.filter((one) => one.key === 'Content-Security-Policy');
      expect(found, name).toEqual([{ key: 'Content-Security-Policy', value: policy }]);
    }
  });

  it('an element may stand in one, and brings its own policy, as files do', () => {
    const [element = '', file = ''] = FILES;
    expect(headersOf(element).has('X-Frame-Options')).toBe(false);
    expect(headersOf(file).get('X-Frame-Options')).toBe('DENY');
    for (const path of FILES) {
      expect(headersOf(path).has('Content-Security-Policy'), path).toBe(false);
      expect(headersOf(path).get('X-Content-Type-Options'), path).toBe('nosniff');
    }
  });

  it('files and private addresses tell nobody where a visitor came from, and stay out of search', () => {
    for (const path of [...FILES, ...NAMED]) {
      expect(headersOf(path).get('Referrer-Policy'), path).toBe('no-referrer');
      expect(headersOf(path).get('X-Robots-Tag'), path).toBe('noindex, nofollow');
    }
    expect(headersOf('/mali').get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
  });

  it('whatever answers at a private address is kept by nobody; elsewhere each answer says for itself', () => {
    for (const path of [...NAMED, '/link/abc/recipes/share.jpg', '/link/abc/text/recipes']) {
      expect(headersOf(path).get('Cache-Control'), path).toBe('private, no-store');
    }
    for (const path of [...FILES, '/mali', '/studio', '/linked']) {
      expect(headersOf(path).has('Cache-Control'), path).toBe(false);
    }
  });
});

it('the policy keeps one element from another', () => {
  const policy = policyFor({ key: 'small/a', version: 2 }, origin);
  expect(policy).not.toContain('/embed/ ');
  expect(policy).toContain('/embed/small/a/2/');
});
