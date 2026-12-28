import type { Answers, Kind } from '@hrizzup/page';
import type { Result, Way } from './way.ts';

/** What somebody gave for each question: a choice's id, several, words, file ids, or a number between two words. */
export type Given = { [ask: string]: string | string[] | number };
/** One line we now believe, and the question it came from. The person can cross each out. */
export type Told = { line: string; from: string };

/** The plain form: short questions, each on a screen of its own. */
const plain: Way = {
  id: 'plain',
  title: 'Make your page',
  says: 'A few questions, each can be skipped.',
  asks: [
    {
      id: 'kind',
      ask: 'Who is the page for?',
      as: 'one',
      fills: 'kind',
      choices: [
        { id: 'person', says: 'A person', tells: {} },
        { id: 'business', says: 'A business', tells: {} },
        { id: 'organisation', says: 'An organisation', tells: {} },
      ],
    },
    { id: 'name', ask: 'What is the name?', as: 'type', fills: 'name' },
    { id: 'for', ask: 'What do people come for?', as: 'type', fills: 'for', skip: true },
    { id: 'loves', ask: 'What do you love?', as: 'type', fills: 'loves', skip: true },
    { id: 'words', ask: 'Say something in your own words', as: 'type', fills: 'words', skip: true },
    { id: 'link', ask: 'Do you have a link to share?', as: 'type', fills: 'link', skip: true },
    { id: 'files', ask: 'A photo of your own?', as: 'photo', fills: 'files', skip: true },
  ],
};

/** Every way of coming in. */
export const ways: readonly Way[] = [plain];

const list = (value: Given[string] | undefined): string[] =>
  (Array.isArray(value) ? value : String(value ?? '').split(','))
    .map((one) => one.trim())
    .filter((one) => one !== '');

/** What somebody's answers to a way come to. */
export function runWay(
  way: Way,
  given: Given,
): { answers: Answers; result?: Result; told: Told[] } {
  const by = (fills: string) => {
    const ask = way.asks.find((one) => one.fills === fills);
    return ask && given[ask.id];
  };
  const text = (fills: string): string | undefined => {
    const said = String(by(fills) ?? '').trim();
    return said === '' ? undefined : said;
  };
  const kind = (text('kind') ?? way.kind ?? 'person') as Kind;
  const link = text('link');
  const answers: Answers = {
    kind,
    name: (text('name') ?? 'My page').slice(0, 80),
    for: list(by('for')).slice(0, 3),
    loves: list(by('loves')).slice(0, 12),
    told: {},
    files: list(by('files')),
    ...(text('line') ? { line: text('line') } : {}),
    ...(text('city') ? { city: text('city') } : {}),
    ...(text('words') ? { words: text('words') } : {}),
    ...(link ? { link: /^[a-z]+:/i.test(link) ? link : `https://${link}` } : {}),
  };
  const told = answers.loves.map((line) => ({ line, from: 'loves' }));
  return { answers, told, ...(way.results?.[0] ? { result: way.results[0] } : {}) };
}
