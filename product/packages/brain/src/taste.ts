import type { FactsLike, PageLike, ShelfLike } from './page.ts';
import { see } from './see.ts';
import type { Card, Taste } from './types.ts';

/** One line we believe because of a fact on the page, and the facts without it. */
type Line = { line: string; from: string; less: Partial<FactsLike> };

function linesOf({ facts }: PageLike): Line[] {
  const { loves = [], for: purposes = [] } = facts;
  const lines: Line[] = [
    ...loves.map((love) => ({
      line: `You love ${love}.`,
      from: 'facts/loves',
      less: { loves: loves.filter((one) => one !== love) },
    })),
    ...purposes.map((purpose) => ({
      line: `People come to you for ${purpose}.`,
      from: 'facts/for',
      less: { for: purposes.filter((one) => one !== purpose) },
    })),
  ];
  if (facts.hours?.week.some((day) => day.length > 0)) {
    const line = 'You have told people when you are there.';
    lines.push({ line, from: 'facts/hours', less: { hours: undefined } });
  }
  if (facts.place) {
    const line = `You are in ${facts.place.city ?? facts.place.words}.`;
    lines.push({ line, from: 'facts/place', less: { place: undefined } });
  }
  if (facts.song) {
    const line = `Your song is ${facts.song.title}.`;
    lines.push({ line, from: 'facts/song', less: { song: undefined } });
  }
  return lines;
}

/** The page as its owner wants it understood: without the facts whose line they crossed out. */
export function heard(page: PageLike, crossed: readonly string[] = []): PageLike {
  let facts = page.facts;
  for (const said of crossed) {
    const less = linesOf({ ...page, facts }).find(({ line }) => line === said)?.less;
    if (less) facts = { ...facts, ...less };
  }
  return facts === page.facts ? page : { ...page, facts };
}

const aboutLine = (word: string) => `This page is about ${word}.`;
const feelsLine = (word: string) => `Its things feel ${word}.`;

/**
 * What a page tells about its owner, line by line, each with where it stands, so its owner can read all
 * of it and cross out what's wrong. It is worked out from the page each time and kept nowhere else.
 * What is crossed out changes the ideas; it never enters the digest, crossed out or not.
 */
export function tasteOf(
  page: PageLike,
  kept: { no?: readonly string[] } = {},
  shelf?: ShelfLike,
): Taste {
  const crossed = [...new Set(kept.no)];
  const { card } = see(heard(page, crossed), shelf);
  const isLeft = ({ line }: { line: string }) => !crossed.includes(line);
  const goes = card.goes.map((word) => ({ word, line: aboutLine(word), from: 'things' }));
  const mood = card.mood.map((word) => ({ word, line: feelsLine(word), from: 'things' }));
  const told = [...linesOf(page), ...goes, ...mood].filter(isLeft);
  const no = {
    goes: goes.filter((one) => !isLeft(one)).map(({ word }) => word),
    mood: mood.filter((one) => !isLeft(one)).map(({ word }) => word),
  };
  return {
    likes: {
      goes: goes.filter(isLeft).map(({ word }) => word),
      mood: mood.filter(isLeft).map(({ word }) => word),
    },
    no: {
      ...(no.goes.length ? { goes: no.goes } : {}),
      ...(no.mood.length ? { mood: no.mood } : {}),
    },
    told: told.map(({ line, from }) => ({ line, from })),
    never: crossed,
  };
}

/** The card of a page without what its owner said is wrong about them. */
export function asToldOf(card: Card, { no }: Pick<Taste, 'no'> = { no: {} }): Card {
  if (!no.goes?.length && !no.mood?.length) return card;
  return {
    ...card,
    goes: card.goes.filter((word) => !no.goes?.includes(word)),
    mood: card.mood.filter((word) => !no.mood?.includes(word)),
  };
}
