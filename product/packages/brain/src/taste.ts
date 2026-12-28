import type { PageLike, ShelfLike } from './page.ts';
import { see } from './see.ts';
import type { Taste } from './types.ts';

/**
 * What a page tells about its owner, line by line, each with where it stands, so its owner can read all
 * of it and cross out what's wrong. It is worked out from the page each time and kept nowhere else.
 */
export function tasteOf(
  page: PageLike,
  kept: { no?: readonly string[] } = {},
  shelf?: ShelfLike,
): Taste {
  const seen = see(page, shelf);
  const crossed = new Set(kept.no);
  const told: { line: string; from: string }[] = [];
  const tell = (line: string, from: string) => {
    if (!crossed.has(line)) told.push({ line, from });
  };
  const { facts } = page;
  for (const love of facts.loves ?? []) tell(`You love ${love}.`, 'facts/loves');
  for (const purpose of facts.for ?? []) tell(`People come to you for ${purpose}.`, 'facts/for');
  if (facts.hours?.week.some((day) => day.length > 0))
    tell('You have told people when you are there.', 'facts/hours');
  if (facts.place) tell(`You are in ${facts.place.city ?? facts.place.words}.`, 'facts/place');
  if (facts.song) tell(`Your song is ${facts.song.title}.`, 'facts/song');
  return {
    likes: { goes: seen.card.goes, mood: seen.card.mood },
    no: {},
    told,
    never: [...crossed],
  };
}
