import type { Look } from '@hrizzup/page';
import { contrast, lch, roles } from '@hrizzup/remix';
import type { Photo } from './stuff.ts';

/**
 * Looks written by hand, one a line: what the page lies on, its five colours (ground, paper, ink, accent, second accent), its type, its
 * letters, its handwriting, how things are held. None belongs to a trade: a law office may be yellow. A new look is a new row.
 *
 * `side` is what somebody sees from across the room, so three pages beside each other are never three shades of one.
 */
export type WrittenLook = Omit<Look, 'dials' | 'light'> & {
  id: string;
  like: string;
  side: 'pale' | 'strong' | 'dark';
  /** What it says, in the library's words for moods. */
  mood: readonly string[];
};

type Row = [
  id: string,
  like: string,
  side: WrittenLook['side'],
  ground: string,
  colours: string,
  text: Look['text'],
  letters: string,
  hand: string,
  tie: Look['tie'],
  mood: string,
];

const plain = 'plain';
const ROWS: readonly Row[] = [
  // strong: the colour is the first thing anybody sees
  ['lemon', 'a yellow poster, black type', 'strong', plain, 'f6d40d fff7c4 15130a c62a1a 1d3fa8', 'narrow', plain, 'again', 'bare', 'cheerful loud'],
  ['tomato', 'a red van with a white name', 'strong', plain, 'd52b1e b81f14 fff6ea ffd23f 1c1210', 'grotesk', 'paint street', 'nextdoor', 'tape', 'loud proud'],
  ['pool', 'the tiles of a swimming pool', 'strong', plain, '18a9b8 d9f3f3 07232b ffdd3c c9341c', 'grotesk', plain, 'nextdoor', 'clip', 'cheerful tidy'],
  ['cobalt', 'a drawing on blue paper', 'strong', plain, '1c3ed6 1632b0 ffffff ffe04a ff9b85', 'mono', plain, 'again', 'bare', 'proud tidy'],
  ['tangerine', 'the skin of an orange', 'strong', plain, 'f58220 ffe6cc 22100a 22100a 0f5c63', 'slab', plain, 'annie', 'pin', 'cheerful funny'],
  ['lilac', 'soap and a violet towel', 'strong', plain, 'c7b1f2 efe7ff 1e1038 d8401f 14614c', 'round', plain, 'dawning', 'tape', 'funny tender'],
  ['grass', 'a football pitch in May', 'strong', plain, '2f8f3e e6f5d8 07210e fff04d ffffff', 'narrow', 'print poster', 'nextdoor', 'bare', 'loud cheerful'],
  ['salmon', 'the pages with the prices in an old newspaper', 'strong', plain, 'f3bfa2 fde6d8 1f1613 0d5560 9c1f2e', 'news', plain, 'cedar', 'bare', 'tidy proud'],
  ['mustard', 'a kitchen from 1971', 'strong', plain, 'd8a21b fff1c9 24180a 7a2412 14524f', 'serif', plain, 'zeyada', 'pin', 'nostalgic cozy'],
  ['candy', 'a sticker on a school bag', 'strong', plain, 'ff8fb8 ffe5ef 2a0a1c 1f3fd0 ffe04a', 'round', 'sticker bubble', 'nextdoor', 'tape', 'cheerful wild'],
  ['olive', 'an army tent with a red cross', 'strong', plain, '7d7f3a eeeed2 14150a ffd98a b3331d', 'slab', 'print stencil', 'again', 'clip', 'restless proud'],
  // pale: daylight, and much air
  ['white', 'black on white, and one red thing', 'pale', plain, 'ffffff f1f1f0 0b0b0b e0301e 1a49d8', 'grotesk', plain, 'annie', 'bare', 'tidy proud'],
  ['ballpoint', 'a school exercise book, blue pen', 'pale', 'paper laid', 'f3f6fb ffffff 1b2d8c d2333c 2c7a5a', 'typewriter', plain, 'cedar', 'tape', 'tender nostalgic'],
  ['mint', 'the waiting room of a dentist you like', 'pale', plain, 'cfeadb ffffff 0d332b d13a5e 1d5fa8', 'grotesk', plain, 'annie', 'clip', 'gentle tidy'],
  ['newsprint', 'a printed page, grey and busy', 'pale', 'paper speckled', 'e2e2dc f6f6f2 171717 b4121c 27466e', 'news', plain, 'again', 'bare', 'proud melancholy'],
  ['sheet', 'a bed sheet on a line', 'pale', 'cloth linen', 'dfe8ee ffffff 16283a c4472c 2f7f86', 'serif', plain, 'dawning', 'pin', 'gentle tender'],
  ['concrete', 'an empty gallery', 'pale', 'wall concrete', 'd3d4d1 f2f2f0 121212 e8400f 24507a', 'grotesk', plain, 'annie', 'bare', 'tidy strange'],
  ['ice', 'a slip from a machine', 'pale', plain, 'e9f0f1 ffffff 13262b 0b7f6c d2452e', 'mono', plain, 'again', 'clip', 'tidy strange'],
  ['picnic', 'a red checked tablecloth', 'pale', 'cloth gingham', 'e9a79c fffaf4 3a0f12 a81f2b 1e5b4a', 'slab', plain, 'nextdoor', 'pin', 'cozy cheerful'],
  ['plaster', 'a pink wall in the sun', 'pale', 'wall plaster', 'eec0b0 fff1ea 33131a 1f5f52 b23a2a', 'serif', plain, 'zeyada', 'frame', 'romantic gentle'],
  ['cardboard', 'the side of a box, stamped', 'pale', 'paper card', 'cfa676 fbf1df 1d130b b3261a 1c4a7a', 'slab', 'print stencil', 'annie', 'tape', 'funny restless'],
  // dark: evening
  ['bus', 'the last bus home', 'dark', plain, '11141d 1d2230 f3efe4 ff5a3c 86b7ff', 'grotesk', plain, 'again', 'bare', 'restless melancholy'],
  ['bottle', 'a green bottle against the light', 'dark', plain, '0f3a2c 174b3a f1f3df f5b63f f08a6b', 'serif', plain, 'dawning', 'frame', 'gentle proud'],
  ['aubergine', 'velvet seats in a small theatre', 'dark', plain, '33112f 471b41 fae7ee ffa03d 7fd3c6', 'serif', 'bulbs street', 'zeyada', 'frame', 'romantic secretive'],
  ['arcade', 'a room full of machines', 'dark', plain, '0d0f2b 1a1d45 f2f4ff ffd400 ff5fa2', 'mono', 'pixels pixel', 'nextdoor', 'bare', 'wild funny'],
  ['tweed', 'a good coat', 'dark', 'cloth tweed', '26344b 32435f f4ecdb e8a13a c9d6e6', 'slab', plain, 'cedar', 'stitch', 'nostalgic tidy'],
  ['shed', 'a green shed that has seen rain', 'dark', 'wood shed', '27493c f3ecd8 f7f1de ffcf4a f08d62', 'slab', 'paint street', 'annie', 'pin', 'cozy proud'],
  ['oakwood', 'a table many people have sat at', 'dark', 'wood oak', '5a3820 f6ecd9 fdf4e3 ffc861 e9806a', 'typewriter', plain, 'cedar', 'tape', 'cozy nostalgic'],
  ['slate', 'a school blackboard', 'dark', 'wall plaster', '27302f 384442 f4f5ee f6e27a f09a9a', 'round', plain, 'cedar', 'tape', 'gentle funny'],
  ['oxblood', 'an old red bag', 'dark', 'cloth leather', '5c1a1c 742528 fbeade f3bd4f e8a08e', 'news', 'print grand', 'dawning', 'stitch', 'proud romantic'],
  ['inkwell', 'a blue so deep it looks black', 'dark', plain, '0a1f44 14305f f0f4fb ff8a5c ffe08a', 'narrow', plain, 'zeyada', 'clip', 'restless secretive'],
];

export const LOOKS: readonly WrittenLook[] = ROWS.map(
  ([id, like, side, ground, colours, text, letters, hand, tie, mood]) => {
    const [sort, is] = ground.split(' ') as [Look['ground']['sort'], string?];
    const [way, set = plain] = letters.split(' ') as [string, string?];
    return {
      id,
      like,
      side,
      ground: is ? { sort, is } : { sort },
      colours: colours.split(' ').map((one) => `#${one}`) as Look['colours'],
      text,
      letters: { way, set },
      hand,
      tie,
      mood: mood.split(' '),
    };
  },
);

/** Whether a photograph's colours can carry a page: something in it calls, or it is truly dark or pale. */
export function painted(photo: Photo): Pick<WrittenLook, 'colours' | 'side'> | null {
  if (photo.colours.length < 3) return null;
  const strongest = Math.max(...photo.colours.map((one) => lch(one).c));
  if (strongest < 0.07) return null;
  const colours = [...roles(photo.colours)] as Look['colours'];
  const { l, c } = lch(colours[0]);
  return { colours, side: l < 0.45 ? 'dark' : c > 0.075 ? 'strong' : 'pale' };
}

/** How differently two pages greet somebody: their grounds, seen from across the room. 0 the same, about 1 black and white. */
export function apartLooks(a: Pick<Look, 'colours'>, b: Pick<Look, 'colours'>): number {
  const [x, y] = [lch(a.colours[0]), lch(b.colours[0])];
  const turn = ((x.h - y.h) * Math.PI) / 180;
  const hue = Math.sqrt(Math.max(0, x.c ** 2 + y.c ** 2 - 2 * x.c * y.c * Math.cos(turn)));
  return Math.abs(x.l - y.l) + hue * 2.2;
}

/** Whether words in the page's ink can be read on one of its other colours, so that a band may stand on it. */
export const carries = (colours: Look['colours'], on: number): boolean =>
  Math.max(contrast(colours[2], colours[on] as string), contrast(colours[0], colours[on] as string)) >= 4.5;
