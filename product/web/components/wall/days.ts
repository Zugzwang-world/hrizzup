import type { FileFacts, Json, Page } from '@hrizzup/page';
import { resolve } from '@hrizzup/page';

/** One day of a journey, read out of a page's own things. */
export type Day = {
  id: string;
  /** Such as "2 October"; empty when the day has no date. */
  day: string;
  year: string;
  title: string;
  text: string;
  place: string;
  people: string;
  picture?: FileFacts;
  says: string;
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const words = (value: Json | undefined): string => (typeof value === 'string' ? value : '');
const group = (value: Json | undefined): { [key: string]: Json } =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {};

/** The days on a page, the newest first. */
export function daysOf(page: Page, files: Readonly<Record<string, FileFacts>>): Day[] {
  return page.things
    .filter((thing) => thing.is === 'own/day' && !thing.hidden)
    .map((thing) => ({ id: thing.id, fill: group(resolve(page, thing)) }))
    .map(({ id, fill }) => {
      const date = /^(\d{4})-(\d{2})-(\d{2})/.exec(words(fill.day));
      const month = date ? MONTHS[Number(date[2]) - 1] : undefined;
      const first = Array.isArray(fill.pictures) ? group(fill.pictures[0]) : {};
      return {
        id,
        date: words(fill.day),
        day: date && month ? `${Number(date[3])} ${month}` : '',
        year: date?.[1] ?? '',
        title: words(fill.title),
        text: words(fill.text),
        place: words(fill.place),
        people: words(fill.people),
        picture: files[words(first.picture)],
        says: words(first.says),
      };
    })
    .filter(({ title }) => title)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map(({ date: _, ...day }) => day);
}
