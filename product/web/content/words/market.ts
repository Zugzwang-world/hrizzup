import type { words } from '@hrizzup/brain';
import type { Part, WareKind } from '@/components/market/ware.ts';

/** Every line of the marketplace, so a remark about a sentence is one change. */
export const market = {
  title: 'Marketplace',
  about: 'Take what you like. It becomes yours: your words, your pictures, your colours.',
  says: 'Take what you like. It becomes yours: your words, your pictures, your colours.',
  /** The headline is the question: every part in it can be tapped and changed. */
  something: 'Something',
  any: {
    job: 'for my page',
    goes: 'about anything',
    mood: 'in any mood',
    colour: 'in any colour',
  } satisfies Record<Part, string>,
  ask: {
    job: 'What should it do?',
    goes: 'What is it about?',
    mood: 'What should it feel like?',
    colour: 'Which colour?',
  } satisfies Record<Part, string>,
  change: (part: string) => `${part}. Change it`,
  again: 'Start again',
  none: 'Nothing is all of that yet.',
  nearly: 'These come close.',
  /** The shelf only somebody with a page of their own sees. */
  forYours: 'For your page',
  forYoursSays: (name: string) => `They go with what is on “${name}”.`,
  pages: {
    title: 'Whole pages',
    says: 'Take how one looks. Your words stay yours.',
    others: 'Other pages',
  },
  example: 'An example. Nobody real.',
  isExample: 'Example',
  /** The name in the browser's tab, for a page nobody real made. */
  titleOf: (name: string) => `${name}, an example`,
  newPage: 'My page',
  /** Whose name stands in a thing somebody only looks at, without a page of their own. */
  you: 'Your name',
  took: (name: string) => `${name}, from the marketplace`,
  gone: 'This is gone from the shelf.',
  offline: 'There is no connection. Try again when it’s back.',
  notTaken: 'That didn’t work. Try once more.',
  /** Told to somebody who can't see that the things below have changed. */
  fits: (chosen: string) => `Something ${chosen}. These fit.`,
  coming: 'Fetching the shelf.',
  failed: 'The shelf didn’t come. Close this and open it again.',
  shelves: {
    'what I make': 'To show what you make',
    'write to me': 'For people to write on',
    'my music': 'For your music',
    'right now': 'For what’s going on now',
    'just to play with': 'To play with',
    'who I am': 'To say who you are',
  } as Record<string, string>,
  all: 'All of these',
  mine: 'My page',
  back: 'All things',
  take: 'Put it on my page',
  taken: 'It’s on your page',
  yours: 'It arrives with your words in it, and you can change everything about it.',
  look: 'It arrives with your words in it. How it works stays as it is, how it looks is yours.',
  ideas: 'What people could make of it',
  from: 'Remixed from',
  became: 'Made from this',
  lookFrom: 'This look was remixed from',
  lookBecame: 'Others went on from it',
  began: 'where it began',
  by: (name: string) => `by ${name}`,
  made: 'Made by Hrizzup.',
  takeLook: 'Give my page this look',
  lookOnly:
    'Your words and pictures stay where they are. Only the look changes, and you can take it back.',
  visit: 'See the whole page',
  with: 'Goes well with it',
  kinds: {
    element: 'Element',
    core: 'Core element',
    remix: 'Remix',
    look: 'Look',
    page: 'Page',
    find: 'Find',
  } satisfies Record<WareKind, string>,
} as const;

/**
 * How each word of the brain's lists reads inside "Something for my music, about animals, funny, in red.", in the order they are
 * offered. A word the brain learns has to be given its line here, or this doesn't compile.
 */
const phrases = {
  job: {
    'who I am': 'that says who I am',
    'my pictures': 'for my pictures',
    'my music': 'for my music',
    'write to me': 'people can write on',
    'what I love': 'for what I love',
    'what I make': 'for what I make',
    'where I am': 'that says where I am',
    'right now': 'for what’s going on now',
    'doors to my pages': 'that leads to my other pages',
    'the way in': 'to come in by',
    'just to play with': 'to play with',
    'what lies behind': 'to lie behind it all',
    'my shelf': 'for my shelf',
    'my words': 'for my words',
  },
  goes: {
    music: 'about music',
    'film and television': 'about film and television',
    games: 'about games',
    'books and writing': 'about books and writing',
    'food and drink': 'about food and drink',
    animals: 'about animals',
    'plants and gardens': 'about plants and gardens',
    'travel and roads': 'about travel and roads',
    'sea and water': 'about sea and water',
    'sky and weather': 'about sky and weather',
    'night and sleep': 'about night and sleep',
    'home and family': 'about home and family',
    friends: 'about friends',
    love: 'about love',
    school: 'about school',
    'work and trade': 'about work and trade',
    'shops and money': 'about shops and money',
    sport: 'about sport',
    'clothes and beauty': 'about clothes and beauty',
    'making things': 'about making things',
    'machines and computers': 'about machines and computers',
    'holidays and parties': 'about holidays and parties',
    childhood: 'about childhood',
    collecting: 'about collecting',
    'luck and belief': 'about luck and belief',
    'the city': 'about the city',
    'letters and post': 'about letters and post',
    'pictures and drawing': 'about pictures and drawing',
  },
  mood: {
    cheerful: 'cheerful',
    cozy: 'cozy',
    eerie: 'eerie',
    funny: 'funny',
    gentle: 'gentle',
    loud: 'loud',
    melancholy: 'melancholy',
    nostalgic: 'nostalgic',
    proud: 'proud',
    restless: 'restless',
    romantic: 'romantic',
    secretive: 'secretive',
    strange: 'strange',
    tender: 'tender',
    tidy: 'tidy',
    wild: 'wild',
  },
  colour: {
    red: 'in red',
    orange: 'in orange',
    yellow: 'in yellow',
    green: 'in green',
    teal: 'in teal',
    blue: 'in blue',
    purple: 'in purple',
    pink: 'in pink',
    brown: 'in brown',
    black: 'in black',
    white: 'in white',
    grey: 'in grey',
    many: 'in many colours',
  },
} satisfies {
  job: Record<words.Job, string>;
  goes: Record<words.Goes, string>;
  mood: Record<words.Mood, string>;
  colour: Record<words.Colour, string>;
};

/** The words of each list, in the order they are offered. */
export const lists = Object.fromEntries(
  Object.entries(phrases).map(([part, said]) => [part, Object.keys(said)]),
) as Record<Part, string[]>;

/** One word of a list, as it stands in the sentence. */
export const phrase = (part: Part, word: string): string =>
  (phrases[part] as Readonly<Record<string, string>>)[word] ?? word;

/** The same word as it stands in a list to choose from. */
export function plainly(part: Part, word: string): string {
  const says = phrase(part, word).replace(/^(about|in) /, '');
  return says.charAt(0).toUpperCase() + says.slice(1);
}
