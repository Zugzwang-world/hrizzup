import { keysOf, type Page, type Switches, shown, words } from '@hrizzup/page';
import { random } from '@hrizzup/page/testing';
import { shelf } from '@hrizzup/shelf/all';
import { fullPage, hiddenBy } from './full-page.ts';

/**
 * Whether anything a link hides ever leaves the server (docs/design/studio-links.md, section 5): a full page is published, six links
 * with random switches stand beside its own, and every address and call that shows it is asked for every link. In no header and no body,
 * however it is written, may there be a word or an id the link hides, nor anything of the other links; and each word it shows has to be
 * there, or the check would pass on an empty page.
 */
export type Got = { status: number; headers: Record<string, string>; body: string };
type Init = { method?: string; headers?: Record<string, string>; body?: string };
export type Asks = {
  /** A call of the studio as the page's owner. */
  owner(name: string, input: object): Promise<Record<string, unknown>>;
  /** Any request, as somebody who isn't signed in. Follows no redirect. */
  get(path: string, init?: Init): Promise<Got>;
  /** Waits as long as the site has promised to need (`SETTLED_MS`). */
  settle?(): Promise<void>;
};
/** The promise: three seconds after a change nobody is handed anything older, whatever the address. */
export const SETTLED_MS = 3000;
type Made = Switches & { id: string; code: string | null; name: string; sort: string };
/** An address that is asked, and what has to come: a status, a sort of answer, the shown words of its room. */
type Asked = {
  at: string;
  init?: Init;
  status?: number | readonly number[];
  type?: string;
  has?: 'room';
  /** "Not found" will do as well, with nothing of the page in it. */
  orNone?: boolean;
};

/** `secrets`: what no answer may ever hold, whatever the link: the owner's mail, their account. */
export async function everyByte(
  { owner, get, settle }: Asks,
  name: string,
  seed: number,
  secrets: readonly string[] = [],
) {
  const r = random(seed);
  const { page: made, tokens: all } = fullPage(seed);
  const tokens = all.map((one) => one.says);
  const { id } = (await owner('page.start', { page: made })) as { id: string };
  const { page } = (await owner('page.get', { id })) as { page: Page };
  const keys = keysOf(page);
  const pick = (share: number) => keys.filter(() => r.chance(share));

  const { links: own } = (await owner('links.list', { id })) as { links: Made[] };
  const main = own[0] as Made;
  await owner('page.publish', { id, name });
  // Every room is looked at before the switch, so what follows also shows that no older copy is handed out.
  const atFirst = [`/${name}`, ...page.rooms.map(({ word }) => `/${name}/${word}`)];
  await Promise.all(atFirst.flatMap((at) => [get(at), get(`${at}.md`)]));
  const links: Made[] = [
    ((await owner('links.set', { id, link: main.id, hide: pick(0.3) })) as { link: Made }).link,
  ];
  for (let i = 0; i < 6; i += 1) {
    const hide = pick(0.4);
    const show = keys.filter((key) => !hide.includes(key) && r.chance(0.8));
    if (i === 0) hide.push('prices');
    if (i === 1) hide.push('reach');
    const input = { id, name: `linkname${r.id('', 10)}`, show, hide };
    links.push(((await owner('links.make', input)) as { link: Made }).link);
  }

  const ids = [...page.rooms, ...page.bands, ...page.things, ...page.lists]
    .map((one) => one.id)
    .concat(keys.filter((key) => key.includes('/')).map((key) => key.split('/')[1] as string))
    .filter((one) => /_[a-z0-9]{8}$/.test(one));
  await settle?.();
  const wrong: string[] = [];
  let answers = 0;
  let found = 0;

  for (const link of links) {
    const isMain = link.sort === 'main';
    const seen = shown(page, link, shelf);
    const text = JSON.stringify(seen);
    const never = [
      ...hiddenBy(link, all),
      ...[...tokens, ...ids].filter((one) => !text.includes(one)),
      id,
      ...secrets,
      ...links.flatMap((one) => [one.id, one.name]),
      ...links.flatMap((one) => (one.code && one.code !== link.code ? [one.code] : [])),
      ...(isMain ? [] : [name]),
    ];
    /** Looks for what may not be there, and for the words that have to be. */
    const look = (
      at: string,
      got: Got,
      { isEmpty = false, says = [] as readonly string[] } = {},
    ) => {
      answers += 1;
      const edge = got.headers['x-vercel-cache'];
      const from = edge ? ` (${edge}, ${got.headers.age ?? 0} s old)` : '';
      const readable = readings(`${JSON.stringify(got.headers)}\n${got.body}`);
      for (const one of new Set(isEmpty ? [...never, ...tokens] : never)) {
        // A room somebody asks for by a word of their own may say that word back.
        if (at.toLowerCase().includes(one.toLowerCase())) continue;
        if (readable.some((reading) => reading.includes(one)))
          wrong.push(`${at}${from} has ${one}`);
      }
      const lost = says.filter((one) => !readable.some((reading) => reading.includes(one)));
      found += says.length - lost.length;
      if (lost.length > 0) {
        wrong.push(`${at}${from} (${got.status}) lacks ${lost.slice(0, 3).join(', ')}`);
      }
    };
    const wordsIn = (rooms: readonly string[]) => {
      const says = words(seen, shelf).filter((one) => rooms.includes(one.room));
      return tokens.filter((one) => says.some((word) => word.says.includes(one)));
    };

    const base = isMain ? `/${name}` : `/link/${link.code}`;
    const everyRoom = ['', ...page.rooms.map((one) => one.id)];
    // Each room by the address this link gives it, and by its own where that is another one: nothing stands there then.
    const places = everyRoom.flatMap((room) => {
      const own = page.rooms.find((one) => one.id === room)?.word;
      const word = seen.rooms.find((one) => one.id === room)?.word;
      const there = { room, word: word ?? own, isThere: room === '' || word !== undefined };
      return word === undefined || word === own
        ? [there]
        : [there, { room, word: own, isThere: false }];
    });
    const addresses = places.map(({ room, word, isThere }) => {
      const path = word ? `${base}/${word}` : base;
      const flight = 'text/x-component';
      const early = { RSC: '1', 'Next-Router-Prefetch': '1' };
      // On Vercel a page's data at `/<name>` is "not found" (docs/design/pages-preview.md, section F). Nothing of ours asks for it.
      const orNone = isMain && !word;
      const segment = { ...early, 'Next-Router-Segment-Prefetch': '/_tree' };
      const asked: Asked[] = [
        { at: path, status: isMain && !isThere ? 404 : 200, type: 'text/html', has: 'room' },
        { at: `${path}/` },
        { at: path, init: { method: 'HEAD' } },
        {
          at: `${path}?_rsc=1`,
          init: { headers: { RSC: '1' } },
          type: flight,
          has: 'room',
          orNone,
        },
        { at: `${path}?_rsc=1`, init: { headers: early }, type: flight, orNone },
        { at: `${path}?_rsc=1`, init: { headers: segment } },
        { at: `${path}?everything=1` },
        isMain
          ? { at: `${path}.md`, status: isThere ? 200 : 404, type: 'text/', has: 'room' }
          : { at: `${path}.md` },
        { at: `${path}/share.jpg` },
        { at: word ? `${base}/text/${word}` : `${base}/text` },
        ...(isMain
          ? [{ at: path.toUpperCase() }]
          : [
              // Next.js puts this address right; Vercel's own routing takes the capital and opens the same page.
              {
                at: path.replace('/link/', '/Link/'),
                ...(word ? {} : { status: [200, 308], has: 'room' as const }),
              },
            ]),
      ];
      return { room, word, isThere, asked };
    });
    const flat = addresses.flatMap(({ room, isThere, asked }) =>
      asked.map((one) => ({ room, isThere, ...one })),
    );
    await inTurns(flat, 8, async ({ room, isThere, at, init, status, type, has, orNone }) => {
      let got = await get(at, init);
      // Next.js sends a request for a page's data on to the address that fits its headers.
      const next = got.headers.location;
      if (got.status === 307 && next) {
        look(at, got, { isEmpty: !isThere });
        got = await get(next.replace(/^https?:\/\/[^/]+/, ''), init);
      }
      const isNone = orNone === true && got.status === 404;
      const isElsewhere = got.status === 308 || isNone;
      const says = has === 'room' && isThere && !isElsewhere ? wordsIn([room]) : [];
      // Where there is nothing, nothing is said.
      const isEmpty = !isThere || got.status === 404;
      look(`${at} ${JSON.stringify(init ?? '')}`, got, { isEmpty, says });
      if (status !== undefined && ![status].flat().includes(got.status))
        wrong.push(`${at} answered ${got.status}`);
      const sort = got.headers['content-type'] ?? '';
      if (
        type !== undefined &&
        isThere &&
        !isNone &&
        !(got.status === 200 && sort.startsWith(type))
      )
        wrong.push(`${at} ${JSON.stringify(init ?? '')} answered ${got.status} ${sort}`);
      // Whatever answers for a private link is kept nowhere and names it to nobody. An address put right holds nothing.
      if (isMain || got.status === 308) return;
      const kept = got.headers['cache-control'] ?? '';
      if (!kept.includes('no-store') || !kept.includes('private')) wrong.push(`${at}: ${kept}`);
      if (got.headers['referrer-policy'] !== 'no-referrer') wrong.push(`${at}: its referrer`);
      if (!got.headers['x-robots-tag']?.includes('noindex')) wrong.push(`${at}: robots`);
    });

    const json = { method: 'POST', headers: { 'content-type': 'application/json' } };
    await inTurns(addresses, 4, async ({ word, isThere }) => {
      const [call, which] = isMain ? ['page.read', { name }] : ['links.read', { code: link.code }];
      const body = JSON.stringify({ ...which, ...(word ? { word } : {}) });
      const got = await get(`/api/studio/${call}`, { ...json, body });
      // The whole page comes with it, whichever room was asked for.
      const says = isThere ? wordsIn(everyRoom) : [];
      look(`${call} ${word ?? ''}`, got, { isEmpty: !isThere, says });
      if (!isMain) return;
      const api = `/api/v1/identity/pages/${name}`;
      look('the API', await get(word ? `${api}/${word}` : api));
      look('the API, asked for a link', await get(`${api}?link=${word ?? ''}`));
      const tool = { name: 'identity_pages_get', arguments: { username: name, link: word } };
      const said = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: tool };
      const headers = { ...json.headers, accept: 'application/json, text/event-stream' };
      look('MCP', await get('/api/v1/mcp', { ...json, headers, body: JSON.stringify(said) }));
    });
    if (isMain) {
      look('the list', await get('/api/v1/identity/pages'));
      look('the site for machines', await get('/llms-full.txt'));
    }
  }

  // Whatever is wrong with a code, it is one answer: the same bytes, apart from the code.
  const bare = async (code: string) => {
    const { status, body } = await get(`/link/${code}`);
    return `${status} ${body.replaceAll(code, '').replace(/nonce="[^"]*"/g, '')}`;
  };
  const [closed, thrown] = links.slice(-2) as [Made, Made];
  await owner('links.set', { id, link: closed.id, off: true });
  await owner('links.off', { id, link: thrown.id });
  const codes = [closed.code, thrown.code, 'a'.repeat(22), 'B'.repeat(22)] as string[];
  const dead = await Promise.all(codes.map(bare));
  if (new Set(dead).size !== 1) wrong.push('closed links differ from codes nobody ever had');
  if (dead.some((one) => tokens.some((token) => one.includes(token))))
    wrong.push('a closed link says something');

  return { id, wrong: [...new Set(wrong)], answers, found };
}

/** A text as it stands, and with its HTML, JSON, URL and base64 writing undone. */
function readings(text: string): string[] {
  const html = text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, one) => String.fromCodePoint(Number(one)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&quot;/g, '"');
  const json = html.replace(/\\u([0-9a-f]{4})/gi, (_, hex) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  );
  const url = json.replace(/%([0-9a-f]{2})/gi, (_, hex) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  );
  const base64 = (text.match(/[A-Za-z0-9+/_-]{16,}={0,2}/g) ?? [])
    .map((one) => Buffer.from(one, 'base64').toString('latin1'))
    .join('\n');
  // React writes a comment between two texts that stand side by side.
  return [text, url.replace(/<!-- -->/g, ''), base64];
}

async function inTurns<T, R>(all: readonly T[], width: number, work: (one: T) => Promise<R>) {
  const out: R[] = [];
  for (let from = 0; from < all.length; from += width) {
    out.push(...(await Promise.all(all.slice(from, from + width).map(work))));
  }
  return out;
}
