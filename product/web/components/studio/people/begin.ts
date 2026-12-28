import { type Files, filesOf, type Page } from '@hrizzup/page';
import { type Answer, ask } from '../calls.ts';
import type { Start } from '../open.ts';
import { type Ready, ready } from '../photos.ts';
import { travelBox } from '../travel-box.ts';
import { withFiles } from './with-files.ts';

type Named = { page: Page; mine: Ready[] };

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
