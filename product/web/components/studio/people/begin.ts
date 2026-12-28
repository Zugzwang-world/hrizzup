import { type Files, filesOf, type Json, type Page } from '@hrizzup/page';
import { type Answer, ask } from '../calls.ts';
import type { Start } from '../open.ts';
import { type Ready, ready } from '../photos.ts';
import { travelBox } from '../travel-box.ts';

type Named = { page: Page; mine: Ready[] };

/** The same page with other files in it. A file that has no other goes, and so does an entry of a list that was about nothing else. */
export function withFiles(page: Page, other: (file: string) => string | undefined): Page {
  const files = new Set(filesOf(page));
  const isFile = (value: Json | undefined): value is string =>
    typeof value === 'string' && files.has(value);
  const walk = (value: Json): Json | undefined => {
    if (isFile(value)) return other(value);
    if (Array.isArray(value)) return value.map(walk).filter((one) => one !== undefined);
    if (value === null || typeof value !== 'object') return value;
    const held = Object.entries(value).filter(([, one]) => one !== undefined) as [string, Json][];
    const kept = held.flatMap(([key, one]) => {
      const now = walk(one);
      return now === undefined ? [] : [[key, now] as const];
    });
    const isEntry = 'id' in value && !('fill' in value);
    if (isEntry && held.some(([, one]) => isFile(one) && other(one) === undefined))
      return undefined;
    return Object.fromEntries(kept);
  };
  return walk(page as unknown as Json) as unknown as Page;
}

async function pictureFrom(files: Files, id: string): Promise<Ready | null> {
  const from = files[id];
  if (!from) return null;
  try {
    const blob = await (await fetch(from.url)).blob();
    return await ready(new File([blob], id, { type: blob.type }));
  } catch {
    return null;
  }
}

/** Its pictures become files of this person's own, named before the page that speaks of them. */
async function named(start: Start): Promise<Named> {
  const mine = new Map<string, Ready>();
  for (const id of filesOf(start.page)) {
    const one = await pictureFrom(start.files, id);
    if (!one) continue;
    const { id: file, sort, wide, tall, small } = one.facts;
    const answer = await ask('files.send', {
      id: null,
      ...{ file, sort, bytes: one.blob.size, type: one.blob.type },
      ...(wide && tall ? { wide, tall } : {}),
      ...(small ? { small } : {}),
    });
    // Nowhere to put pictures: the page begins without them, and asks for them where they stood.
    if (!answer.ok) break;
    mine.set(id, one);
  }
  return {
    page: withFiles(start.page, (file) => mine.get(file)?.facts.id),
    mine: [...mine.values()],
  };
}

/** Begins a page of one's own from a start. Its pictures travel once the studio is open. */
export async function begin(start: Start): Promise<Answer<{ id: string }>> {
  const { page, mine } = await named(start);
  const answer = await ask('page.start', { page });
  if (answer.ok) for (const one of mine) await travelBox().keep(answer.id, one);
  return answer;
}
