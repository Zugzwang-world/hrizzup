import type { Own, Thing } from '@hrizzup/page';

const NAMES: Readonly<Record<Own, string>> = {
  'own/title': 'the title',
  'own/words': 'the words',
  'own/picture': 'the photo',
  'own/pictures': 'the photos',
  'own/cut': 'the cut-out',
  'own/ink': 'the drawing',
  'own/link': 'the link',
  'own/links': 'the links',
  'own/list': 'the list',
  'own/player': 'the song',
  'own/sound': 'the sound',
  'own/facts': 'the hours and place',
  'own/day': 'the day',
  'own/met': 'the people you met',
};

/** "the photo": how a line in the history names a thing. */
export function called(thing: Pick<Thing, 'is'>): string {
  return (NAMES as Readonly<Record<string, string>>)[thing.is] ?? 'it';
}

/** The same as a heading: "Photo". */
export const calledUp = (thing: Pick<Thing, 'is'>): string => {
  const name = called(thing).replace(/^the /, '');
  return name.charAt(0).toUpperCase() + name.slice(1);
};
