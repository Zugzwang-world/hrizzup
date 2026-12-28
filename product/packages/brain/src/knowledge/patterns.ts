import type { Pattern } from '../pattern.ts';
import { AWAY } from './book/away.ts';
import { COLLECTIONS } from './book/collections.ts';
import { CRAFT } from './book/craft.ts';
import { DAYS } from './book/days.ts';
import { DOORS } from './book/doors.ts';
import { GROUND } from './book/ground.ts';
import { HOURS } from './book/hours.ts';
import { LETTERS } from './book/letters.ts';
import { LISTS_BOOK } from './book/lists.ts';
import { OPENING } from './book/opening.ts';
import { PEOPLE } from './book/people.ts';
import { PICTURES } from './book/pictures.ts';
import { PIECES } from './book/pieces.ts';
import { PLACES } from './book/places.ts';
import { RHYTHM } from './book/rhythm.ts';
import { SOUND } from './book/sound.ts';
import { TOGETHER } from './book/together.ts';
import { WORDS } from './book/words.ts';
import { readMoves } from './read.ts';

/**
 * The book of moves as we wrote it: what our own study of pages found people doing, said in general, in
 * our own sentences. Each move names what it rests on: r3 is the third rule, c14 the fourteenth finding
 * of the study of composition, anything with a slash one of our elements. Nobody's words are in it.
 */
export const BOOK: Readonly<Record<string, string>> = {
  opening: OPENING,
  lists: LISTS_BOOK,
  hours: HOURS,
  pictures: PICTURES,
  words: WORDS,
  away: AWAY,
  sound: SOUND,
  places: PLACES,
  days: DAYS,
  people: PEOPLE,
  ground: GROUND,
  letters: LETTERS,
  doors: DOORS,
  rhythm: RHYTHM,
  craft: CRAFT,
  together: TOGETHER,
  collections: COLLECTIONS,
  pieces: PIECES,
};

export const PATTERNS: readonly Pattern[] = Object.values(BOOK).flatMap(readMoves);
