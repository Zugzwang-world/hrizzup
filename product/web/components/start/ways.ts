import type { Ask, Choice, Way } from './way.ts';

/**
 * The ways of coming in that stand here until they come from the list everybody shares: the plain one, the same for somebody else,
 * and one that shows every kind of question. How people come in is still open, so nothing but data is in this file.
 */
const said = (...all: string[]): Choice[] =>
  all.map((says) => ({ id: says.toLowerCase().replace(/[^a-z0-9]+/g, '-'), says }));

const loves = said(
  'Music',
  'Cooking',
  'Books',
  'Football',
  'Drawing',
  'Walking',
  'Old things',
  'Plants',
  'Films',
  'Cycling',
  'Chess',
  'Animals',
  'Photography',
  'Making things',
  'The sea',
  'Dancing',
);

/** One thing of their own, and where each kind of it is asked for. */
const things = (after: string): Ask[] => [
  { id: 'photo', ask: 'Which photo?', as: 'photo', fills: 'photo', goto: after },
  {
    id: 'link',
    ask: 'Where is it?',
    says: 'A film, a song, a shop, anything with an address.',
    as: 'type',
    typed: 'link',
    such: 'example.com',
    fills: 'link',
    goto: after,
  },
];

const plain: Way = {
  id: 'plain',
  title: 'Make your page',
  asks: [
    {
      id: 'kind',
      ask: 'Who is the page for?',
      as: 'one',
      fills: 'kind',
      skip: false,
      choices: [
        { id: 'person', says: 'For me', note: 'One person and what they do or love' },
        {
          id: 'business',
          says: 'For a business',
          note: 'A studio, a clinic, a restaurant, a trade',
          goto: 'business',
        },
        {
          id: 'organisation',
          says: 'For a group',
          note: 'A club, a choir, a school, a cause',
          goto: 'group',
        },
      ],
    },
    {
      id: 'name',
      ask: 'What’s your name?',
      says: 'As you’d like to be called.',
      as: 'type',
      typed: 'name',
      fills: 'name',
      skip: false,
    },
    {
      id: 'for',
      ask: 'What should your page do for you?',
      as: 'some',
      most: 3,
      own: true,
      fills: 'for',
      goto: 'loves',
      choices: said(
        'Find me work',
        'Show what I make',
        'Bring me customers',
        'Help me meet people',
        'Tell my story',
        'Keep my links in one place',
        'Share what I know',
        'Just be fun',
      ),
    },
    {
      id: 'business',
      ask: 'What is it called?',
      as: 'type',
      typed: 'name',
      fills: 'name',
      skip: false,
    },
    {
      id: 'business-for',
      ask: 'What should the page do for you?',
      as: 'some',
      most: 3,
      own: true,
      fills: 'for',
      goto: 'about',
      choices: said(
        'Bring people in',
        'Show our work',
        'Say when we’re open',
        'Get messages',
        'Tell how it began',
        'Find people to work with us',
      ),
    },
    {
      id: 'group',
      ask: 'What is it called?',
      as: 'type',
      typed: 'name',
      fills: 'name',
      skip: false,
    },
    {
      id: 'group-for',
      ask: 'What should the page do for you?',
      as: 'some',
      most: 3,
      own: true,
      fills: 'for',
      goto: 'about',
      choices: said(
        'Find new members',
        'Say what’s on',
        'Show what we’ve done',
        'Keep everybody together',
        'Get messages',
        'Tell how it began',
      ),
    },
    {
      id: 'about',
      ask: 'What is it all about?',
      as: 'some',
      most: 12,
      own: true,
      fills: 'loves',
      goto: 'thing',
      choices: said(
        'Food',
        'Craft',
        'Music',
        'Sport',
        'Repairs',
        'Health',
        'Learning',
        'Art',
        'Books',
        'Plants',
        'Animals',
        'Travel',
        'Clothes',
        'Building',
        'Technology',
        'The neighbourhood',
      ),
    },
    {
      id: 'loves',
      ask: 'What do you love?',
      as: 'some',
      most: 12,
      own: true,
      fills: 'loves',
      choices: loves,
    },
    {
      id: 'thing',
      ask: 'One thing of your own?',
      says: 'The page grows around it.',
      as: 'one',
      choices: [
        { id: 'photo', says: 'A photo', goto: 'photo' },
        { id: 'link', says: 'A link', goto: 'link' },
        { id: 'words', says: 'A few words', goto: 'words' },
        { id: 'nothing', says: 'Nothing yet', goto: 'end' },
      ],
      skip: false,
      goto: 'end',
    },
    ...things('end'),
    {
      id: 'words',
      ask: 'What would you say?',
      says: 'One sentence is enough. It stands on your page as you write it.',
      as: 'type',
      typed: 'words',
      fills: 'words',
      goto: 'end',
    },
  ],
};

const gift: Way = {
  id: 'gift',
  title: 'Make one for somebody',
  asks: [
    {
      id: 'to',
      ask: 'Who is it for?',
      as: 'type',
      typed: 'name',
      fills: 'name',
      skip: false,
    },
    {
      id: 'why',
      ask: 'What’s the occasion?',
      as: 'some',
      most: 1,
      own: true,
      fills: 'for',
      choices: said(
        'A birthday',
        'A thank you',
        'We just met',
        'A goodbye',
        'An anniversary',
        'No reason at all',
      ),
    },
    {
      id: 'loves',
      ask: 'What do they love?',
      as: 'some',
      most: 12,
      own: true,
      fills: 'loves',
      choices: loves,
    },
    {
      id: 'words',
      ask: 'What do you want to tell them?',
      says: 'It’s the first thing they read.',
      as: 'type',
      typed: 'words',
      fills: 'words',
    },
    {
      id: 'thing',
      ask: 'Something that belongs to the two of you?',
      as: 'one',
      choices: [
        { id: 'photo', says: 'A photo', goto: 'photo' },
        { id: 'link', says: 'A link', note: 'Your song, a place', goto: 'link' },
        { id: 'nothing', says: 'Nothing yet', goto: 'from' },
      ],
      skip: false,
      goto: 'from',
    },
    ...things('from'),
    {
      id: 'from',
      ask: 'And who is it from?',
      as: 'type',
      typed: 'name',
      fills: 'from',
      skip: false,
      goto: 'end',
    },
  ],
};

const picture = (id: string, says: string, file: string, kind: string): Choice => ({
  id,
  says,
  picture: file,
  tells: { kind: [kind] },
});

/** Every kind of question once, with a result at the end: what a profiler can use. Marked as a test. */
const kinds = (pictures: Readonly<Record<string, string>>): Way => ({
  id: 'kinds',
  title: 'A test of every kind of question',
  asks: [
    {
      id: 'follow',
      ask: 'Which one do you follow?',
      says: 'A test: every kind of question once.',
      as: 'picture',
      choices: [
        picture('moth', 'The moth', pictures.moth ?? '', 'wander'),
        picture('snail', 'The snail', pictures.snail ?? '', 'keep'),
        picture('frog', 'The frog', pictures.frog ?? '', 'wander'),
        picture('cricket', 'The cricket', pictures.cricket ?? '', 'keep'),
      ],
    },
    {
      id: 'evening',
      ask: 'A free evening',
      as: 'this-or-that',
      choices: [
        { id: 'out', says: 'Out, no plan', tells: { kind: ['wander'] } },
        { id: 'in', says: 'In, one thing, for hours', tells: { kind: ['keep'] } },
      ],
    },
    {
      id: 'desk',
      ask: 'How does your table look?',
      as: 'between',
      choices: [
        { id: 'empty', says: 'Empty', tells: { kind: ['wander'] } },
        { id: 'heaped', says: 'Heaped', tells: { kind: ['keep'] } },
      ],
    },
    { id: 'name', ask: 'What’s your name?', as: 'type', typed: 'name', fills: 'name', skip: false },
    ...things('end').slice(0, 1),
  ],
  results: [
    {
      id: 'wander',
      title: 'You wander',
      says: 'You come home with something you weren’t looking for. Your page should have doors, not a list.',
      picture: pictures.moth,
      when: { kind: ['wander'] },
    },
    {
      id: 'keep',
      title: 'You keep',
      says: 'You know where everything is, and why it’s there. Your page should let people look closely.',
      picture: pictures.snail,
      when: { kind: ['keep'] },
    },
  ],
});

export const ways = (pictures: Readonly<Record<string, string>>): readonly Way[] => [
  plain,
  gift,
  kinds(pictures),
];
