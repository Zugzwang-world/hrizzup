import type { FileFacts, Files } from '@hrizzup/page';
import { ask, type No } from './calls.ts';
import type { Standing } from './open.ts';
import { isPicture, isSound, type Ready, ready } from './photos.ts';
import { travelBox } from './travel-box.ts';

/**
 * A photo's way from this browser to us. It stands on the page at once, from the browser's own memory; the changes that name it wait
 * until the server knows its name, and its bytes travel behind it. What hasn't arrived when the studio is closed goes on the next
 * time it is opened.
 */

/** How far each file on its way has come, 0 to 1, by the address it is shown from meanwhile. */
type Watch = (url: string, share: number | null) => void;
const watching = new Set<Watch>();
export function onTheWay(watch: Watch): () => void {
  watching.add(watch);
  return () => watching.delete(watch);
}
const tell = (url: string, share: number | null) => {
  for (const watch of watching) watch(url, share);
};

const WAITS = [1_000, 3_000, 8_000, 20_000, 60_000];

/** Waits a while, and not a moment longer once the connection is back. */
const aWhile = (tried: number) =>
  new Promise<void>((done) => {
    const over = () => {
      clearTimeout(timer);
      window.removeEventListener('online', over);
      done();
    };
    const timer = setTimeout(over, WAITS[Math.min(tried, WAITS.length - 1)]);
    window.addEventListener('online', over);
  });

/** Nobody's fault and over soon: it is tried again. Everything else is an answer. */
const isPassing = (answer: No) => ['lost', 'busy', 'broken'].includes(answer.why);

async function untilAnswered<T extends { ok: true }>(
  asking: () => Promise<T | No>,
  isOver: () => boolean,
): Promise<T | No | null> {
  for (let tried = 0; !isOver(); tried++) {
    const answer = await asking();
    if (answer.ok || !isPassing(answer)) return answer;
    await aWhile(tried);
  }
  return null;
}

/** A request that can say how far it has come: `fetch` can't, for what it sends. */
function put(
  to: { url: string; headers: Record<string, string> },
  blob: Blob,
  onShare: (share: number) => void,
): Promise<boolean> {
  return new Promise((done) => {
    const request = new XMLHttpRequest();
    request.open('PUT', to.url);
    for (const [name, value] of Object.entries(to.headers)) request.setRequestHeader(name, value);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onShare(event.loaded / event.total);
    };
    request.onload = () => done(request.status >= 200 && request.status < 300);
    request.onerror = () => done(false);
    request.onabort = () => done(false);
    request.send(blob);
  });
}

/** Its picture is fetched before the page shows it from there, so nothing blinks. */
async function fetched(facts: FileFacts): Promise<void> {
  if (facts.sort === 'sound' || facts.sort === 'model') return;
  const image = new Image();
  image.src = facts.url;
  await image.decode().catch(() => undefined);
}

async function travel(draft: Standing, { facts, blob }: Ready, say: (line: string) => void) {
  const { id, small, wide, tall, sort, url } = facts;
  const box = travelBox();
  const isOver = () => draft.isClosed;
  const names = () =>
    untilAnswered(
      () =>
        ask('files.send', {
          id: draft.id,
          ...{ file: id, sort, bytes: blob.size, type: blob.type },
          ...(wide && tall ? { wide, tall } : {}),
          ...(small ? { small } : {}),
        }),
      isOver,
    );

  const named = names();
  draft.before(named);
  let answer = await named;
  let done: { ok: true; file: FileFacts } | No | null = null;
  tell(url, 0);
  for (let tried = 0; answer?.ok && !isOver(); tried++) {
    const { put: to } = answer;
    if (await put(to, blob, (share) => tell(url, share * 0.95))) {
      done = await untilAnswered(() => ask('files.done', { id: draft.id, file: id }), isOver);
      // "gone": it never arrived, whatever the first answer said.
      if (!done || done.ok || done.why !== 'gone' || tried > 2) break;
    }
    if (isOver()) return;
    await aWhile(tried);
    // An address is only good for a while.
    answer = await names();
  }
  if (answer && !answer.ok) done = answer;
  // The studio was closed: it goes on when it is opened again.
  if (!done) return;
  tell(url, null);
  // A page to try things on keeps its photos in this browser.
  if (!done.ok && done.why === 'stays') return;
  await box.drop(draft.id, id);
  if (!done.ok) return say(done.says);
  await fetched(done.file);
  if (isOver()) return;
  draft.know({ [id]: done.file });
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Puts photos and sounds on their way. Gives what the page can show of them right now. `no`: what can't be opened here. */
export async function bringFiles(
  draft: Standing,
  files: readonly File[],
  say: (line: string) => void,
): Promise<{ brought: FileFacts[]; no: number }> {
  const brought: FileFacts[] = [];
  let no = 0;
  // One after another: ten large photos at once are more than a phone's memory holds.
  for (const file of files) {
    const one = isPicture(file) || isSound(file) ? await ready(file).catch(() => null) : null;
    if (!one) {
      no++;
      continue;
    }
    draft.know({ [one.facts.id]: one.facts });
    await travelBox().keep(draft.id, one);
    void travel(draft, one, say);
    brought.push(one.facts);
  }
  return { brought, no };
}

/** Whatever was still on its way when the studio was closed the last time. */
export async function goOn(draft: Standing, say: (line: string) => void): Promise<void> {
  const left = await travelBox().all(draft.id);
  const there: Files = draft.files;
  const mine: Ready[] = [];
  for (const { facts, blob } of left) {
    if (there[facts.id]?.url) void travelBox().drop(draft.id, facts.id);
    else mine.push({ facts: { ...facts, url: URL.createObjectURL(blob) }, blob });
  }
  if (mine.length === 0) return;
  draft.know(Object.fromEntries(mine.map(({ facts }) => [facts.id, facts])));
  for (const one of mine) void travel(draft, one, say);
}
