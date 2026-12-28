import type { Facts } from '@hrizzup/page';

export type Hours = NonNullable<Facts['hours']>;
export type Week = Hours['week'];
type Span = Week[number][number];

const MOST = 2;
export const isTime = (text: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);

/** Seven days, whatever was kept. */
export const seven = (week: Week = []): Week =>
  Array.from({ length: 7 }, (_, day) => week[day] ?? []);

/** Opens a day with the hours of the day before that is open, so a whole week is five taps; or closes it. */
export function toggleDay(week: Week, day: number): Week {
  const all = seven(week);
  const like =
    all.slice(0, day).findLast((one) => one.length > 0) ??
    all.slice(day + 1).find((one) => one.length > 0);
  const opens: Week[number] = like?.map(([from, to]): Span => [from, to]) ?? [['10:00', '18:00']];
  return all.map((one, at) => (at === day ? (one.length > 0 ? [] : opens) : one));
}

export function setTime(week: Week, day: number, span: number, side: 0 | 1, to: string): Week {
  if (!isTime(to)) return week;
  return seven(week).map((one, at) =>
    at === day
      ? one.map(
          (pair, n): Span => (n === span ? (side === 0 ? [to, pair[1]] : [pair[0], to]) : pair),
        )
      : one,
  );
}

/** A break in the middle of the day: from an hour after closing to four hours later, never past midnight. */
export function twice(week: Week, day: number): Week {
  return seven(week).map((one, at) => {
    if (at !== day || one.length === 0) return one;
    if (one.length >= MOST) return one.slice(0, 1);
    const [h = 0, m = '00'] = (one[0]?.[1] ?? '14:00')
      .split(':')
      .map((part, n) => (n ? part : Number(part))) as [number, string];
    const hour = (n: number) => `${String(Math.min(n, 23)).padStart(2, '0')}:${m}`;
    return [...one, [hour(h + 1), hour(h + 5)]];
  });
}

export const isEmpty = (week: Week): boolean => week.every((day) => day.length === 0);

/** Where this person's clock stands, for hours that have no zone yet. */
export const zoneHere = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
