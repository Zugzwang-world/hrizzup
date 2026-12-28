import { type FileFacts, filesOf } from '@hrizzup/page';
import { says } from '@/content/words/studio.ts';
import type { Draft } from '@/lib/studio/draft.ts';
import { ask, type No } from './calls.ts';
import type { Standing } from './open.ts';
import type { Ready } from './photos.ts';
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
): Promise<T | No> {
  for (let tried = 0; ; tried++) {
    const answer = await asking();
    if (answer.ok || !isPassing(answer)) return answer;
    await aWhile(tried);
  }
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

type Named = { ok: true; put: { url: string; headers: Record<string, string> } };

type Trip = {
  /** What the page shows of it until it has arrived. */
  facts: FileFacts;
  page: string;
  /** From here on the server knows its name, so a change may speak of it. */
  named: Promise<unknown>;
  end: Promise<{ ok: true; file: FileFacts } | No>;
};

/** Every file on its way, by its id. A trip belongs to the browser and not to a screen: it goes on whichever screen is open. */
const trips = new Map<string, Trip>();

function tripOf(page: string, one: Ready): Trip {
  const there = trips.get(one.facts.id);
  if (there) return there;
  const names = () => {
    const { id, small, wide, tall, sort } = one.facts;
    return untilAnswered(() =>
      ask('files.send', {
        id: page,
        ...{ file: id, sort, bytes: one.blob.size, type: one.blob.type },
        ...(wide && tall ? { wide, tall } : {}),
        ...(small ? { small } : {}),
      }),
    );
  };
  const named = names();
  const trip = { facts: one.facts, page, named, end: travel(page, one, named, names) };
  trips.set(one.facts.id, trip);
  return trip;
}

async function travel(
  page: string,
  { facts: { id, url }, blob }: Ready,
  named: Promise<Named | No>,
  again: () => Promise<Named | No>,
): Trip['end'] {
  tell(url, 0);
  let answer = await named;
  let end: Awaited<Trip['end']> | undefined;
  let sent = false;
  for (let tried = 0; answer.ok; tried++) {
    sent = await put(answer.put, blob, (share) => tell(url, share * 0.95));
    // Asked too when it couldn't be sent: it may have arrived the last time, and only the answer was lost when the page was left.
    end = await untilAnswered(() => ask('files.done', { id: page, file: id }));
    // "gone": it never arrived, whatever the first answer said. Whoever hears that has a connection, so it isn't tried for ever.
    if (end.ok || end.why !== 'gone' || tried > (sent ? 2 : 5)) break;
    await aWhile(tried);
    // An address is only good for a while.
    answer = await again();
  }
  end = answer.ok ? (end as No) : answer;
  tell(url, null);
  // A page to try things on keeps its photos in this browser.
  if (!end.ok && end.why === 'stays') return end;
  // What couldn't be sent today is sent when the page is opened again.
  if (sent || end.ok || end.why !== 'gone') await travelBox().drop(page, id);
  setTimeout(() => {
    trips.delete(id);
    URL.revokeObjectURL(url);
  }, 20_000);
  return end;
}

/** The page shows a file while it is on its way, and what became of it once it has arrived. */
function follow(draft: Standing, { facts, named, end }: Trip): void {
  draft.know({ [facts.id]: facts });
  draft.before(named);
  void end.then(async (done) => {
    if (done.ok) {
      await fetched(done.file);
      draft.know({ [facts.id]: done.file });
    } else if (done.why !== 'stays') draft.say(done.says || says.photo.lost);
  });
}

/** Puts photos and sounds on their way. Gives what the page can show of them right now. `no`: what can't be opened here. */
export async function bringFiles(
  draft: Standing,
  files: readonly File[],
): Promise<{ brought: FileFacts[]; no: number }> {
  const { isPicture, isSound, ready } = await import('./photos.ts');
  const brought: FileFacts[] = [];
  let no = 0;
  // One after another: ten large photos at once are more than a phone's memory holds.
  for (const file of files) {
    const one = isPicture(file) || isSound(file) ? await ready(file).catch(() => null) : null;
    if (!one) {
      no++;
      continue;
    }
    await travelBox().keep(draft.id, one);
    follow(draft, tripOf(draft.id, one));
    brought.push(one.facts);
  }
  return { brought, no };
}

/**
 * Whatever is still on its way for this page, also from the last time it was open. Done once the server knows all their names: until
 * then no change that speaks of them may go out.
 */
export function goOn(draft: Draft): Promise<void> {
  const all = takeUp(draft);
  taken.set(draft.id, all);
  return all;
}
/** By page: until this is over it isn't known what is still on its way. */
const taken = new Map<string, Promise<void>>();

async function takeUp(draft: Draft): Promise<void> {
  const [left] = await Promise.all([travelBox().all(draft.id), draft.ready]);
  const gone: Trip[] = [];
  for (const { facts, blob } of left) {
    const there = trips.get(facts.id);
    if (!there && draft.files[facts.id]?.url) void travelBox().drop(draft.id, facts.id);
    else {
      gone.push(
        there ?? tripOf(draft.id, { facts: { ...facts, url: URL.createObjectURL(blob) }, blob }),
      );
    }
  }
  for (const one of gone) follow(draft as Standing, one);
  await Promise.all(gone.map((one) => one.named));
}

/**
 * What the page speaks of and we never got: this browser was closed too early, or cleaned, or it was another phone's. The server is
 * asked once more, since that other phone may have sent it meanwhile.
 */
export async function neverCame(draft: Standing): Promise<string[]> {
  const gone = filesOf(draft.page).filter(
    (one) => !/^(https?:|\/)/.test(draft.files[one]?.url ?? ''),
  );
  const asked = gone.map(async (file) => {
    const answer = await ask('files.done', { id: draft.id, file });
    if (answer.ok) draft.know({ [file]: answer.file });
    // Without an answer nobody knows: then publishing itself says what is in the way.
    return answer.ok || isPassing(answer) ? [] : [file];
  });
  return (await Promise.all(asked)).flat();
}

/** Once nothing of this page is on its way any more, whatever became of it. */
export async function arrived(page: string): Promise<void> {
  await taken.get(page);
  await Promise.all([...trips.values()].filter((one) => one.page === page).map((one) => one.end));
}
