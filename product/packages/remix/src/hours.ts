/** Opening hours the way people write them: "Mon-Fri 7:00-16:00, Sat 8-12, Sun closed". */
type Span = [string, string];
export type Week = Span[][];

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const EVERY = [0, 1, 2, 3, 4, 5, 6];

type Token =
  | { is: 'days'; days: number[] }
  | { is: 'time'; hour: number; minutes: string; half?: 'a' | 'p'; sure: boolean; by24?: boolean }
  | { is: 'closed' | 'open' | 'to' | 'and' };

const NAMED = /\b(?:mon|tue|wed|thu|fri|sat|sun|daily|every ?day|week)/;
const WORDS: readonly [RegExp, (m: RegExpExecArray) => Token | undefined][] = [
  [
    /(?:mon(?:days?)?|tue(?:s(?:days?)?)?|wed(?:nesdays?|s)?|thu(?:r(?:s(?:days?)?)?)?|fri(?:days?)?|sat(?:urdays?)?|sun(?:days?)?)\b\.?/y,
    (m) => ({ is: 'days', days: [DAYS.indexOf(m[0].slice(0, 3))] }),
  ],
  [/(?:every ?day|daily|all week|7 days(?: a week)?)\b/y, () => ({ is: 'days', days: EVERY })],
  [/weekdays?\b/y, () => ({ is: 'days', days: [0, 1, 2, 3, 4] })],
  [/weekends?\b/y, () => ({ is: 'days', days: [5, 6] })],
  [/(?:closed|shut)\b/y, () => ({ is: 'closed' })],
  [/(?:24 ?h(?:ours|rs)?|around the clock|all day)\b/y, () => ({ is: 'open' })],
  [
    /(\d{1,2})(?:[:.h](\d\d))?(?: ?([ap])\.?m\b\.?)?(?![\d:])/y,
    (m) => {
      const hour = Number(m[1]);
      const minutes = m[2] ?? '00';
      if (hour > 24 || Number(minutes) > 59 || (hour === 24 && minutes !== '00')) return undefined;
      const half = m[3] as 'a' | 'p' | undefined;
      if (half && (hour < 1 || hour > 12)) return undefined;
      // "07" and "16" can only be one time of the day, "7" could be two
      const by24 = !half && (hour > 12 || (m[1] as string).startsWith('0'));
      return { is: 'time', hour, minutes, sure: !!half || by24, by24, ...(half ? { half } : {}) };
    },
  ],
  [/(?:noon|midday)\b/y, () => ({ is: 'time', hour: 12, minutes: '00', sure: true })],
  [/midnight\b/y, () => ({ is: 'time', hour: 24, minutes: '00', sure: true })],
  [/[-–—]|(?:to|till?|until|through)\b/y, () => ({ is: 'to' })],
  [/[,;&+\n/|]|and\b/y, () => ({ is: 'and' })],
];

/** The words one after the other. One it doesn't know, and nothing of it is taken for sure. */
function tokens(said: string): Token[] | undefined {
  const text = said.toLowerCase().trim();
  const all: Token[] = [];
  let at = 0;
  next: while (at < text.length) {
    // what says nothing about the time
    const skip = /[^\S\n]+|:(?!\d)|(?:we'?re |we are )?open(?: from)?\b|from\b|hours\b/y;
    skip.lastIndex = at;
    const none = skip.exec(text);
    if (none?.[0]) {
      at += none[0].length;
      continue;
    }
    for (const [like, means] of WORDS) {
      like.lastIndex = at;
      const found = like.exec(text);
      if (!found) continue;
      const token = means(found);
      if (!token) return undefined;
      all.push(token);
      at += found[0].length;
      continue next;
    }
    return undefined;
  }
  return all;
}

type Time = Extract<Token, { is: 'time' }>;
type Stretch = readonly [from: Time, to: Time];
const clock = (hour: number, minutes: string) => `${String(hour).padStart(2, '0')}:${minutes}`;

/** What a time can mean, as hours of the day. Nobody opens before four in the morning without saying so. */
function readings(time: Time, sure: boolean, opens: boolean): number[] {
  const { hour, half } = time;
  if (half) return [(hour % 12) + (half === 'p' ? 12 : 0)];
  if (sure || time.sure) return [opens ? hour % 24 : hour];
  if (hour === 12) return opens ? [12] : [12, 24];
  return [hour, hour + 12].filter((one) => !opens || one >= 4);
}

/**
 * One day's stretches, read every way they could be meant. Only when one way is left is it written down: "9 to 5" is a day,
 * since nobody closes at five in the morning, but "8 to 2" is a baker's morning or a bar's night, so it is asked again.
 */
function day(said: readonly Stretch[], sure: boolean): Span[] | undefined {
  let ways: { spans: Span[]; end: number }[] = [{ spans: [], end: -1 }];
  for (const [n, [from, to]] of said.entries()) {
    const last = n === said.length - 1;
    const plain = from.sure && to.sure;
    ways = ways.flatMap((way) =>
      readings(from, sure, true).flatMap((a) =>
        readings(to, sure, false).flatMap((b) => {
          const start = a * 60 + Number(from.minutes);
          const till = b * 60 + Number(to.minutes);
          const night = till < start;
          const long = till - start + (night ? 24 * 60 : 0);
          if (start < way.end || till === start || (night && !last)) return [];
          if (!plain && (long > 16 * 60 || (night && till > 4 * 60))) return [];
          const span: Span = [clock(a, from.minutes), clock(b, to.minutes)];
          return [{ spans: [...way.spans, span], end: till }];
        }),
      ),
    );
  }
  return ways.length === 1 ? ways[0]?.spans : undefined;
}

/** A week, Monday first, or undefined when it can't be read for sure. A day nobody spoke of is closed. */
export function weekIn(said: unknown): Week | undefined {
  if (Array.isArray(said)) {
    // ["Mon 9-17", "Tue 9-17"] says its days itself, seven without a name are Monday to Sunday
    const lines = said.filter((one): one is string => typeof one === 'string');
    if (lines.length === said.length && lines.some((one) => NAMED.test(one.toLowerCase())))
      return weekIn(lines.join(', '));
    return said.length === 7 ? eachDay(said) : undefined;
  }
  if (typeof said === 'object' && said !== null) {
    const week: Week = DAYS.map(() => []);
    const names = Object.entries(said);
    for (const [name, hours] of names) {
      const day = tokens(name.slice(0, 20));
      const got = dayOf(hours);
      if (day?.length !== 1 || day[0]?.is !== 'days' || !got) return undefined;
      for (const n of day[0].days) week[n] = got;
    }
    return names.length ? week : undefined;
  }
  if (typeof said !== 'string' || said.length > 300) return undefined;
  const all = tokens(said);
  if (!all?.length) return undefined;
  // whoever writes 16:00 or 07 once means all of them by the clock of 24 hours
  const times = all.filter((one) => one.is === 'time');
  const by24 = times.some((one) => one.by24) && !times.some((one) => one.half);
  return (by24 ? weekOf(all, true) : undefined) ?? weekOf(all, false);
}

function weekOf(all: readonly Token[], sure: boolean): Week | undefined {
  const week: Week = DAYS.map(() => []);
  let at = 0;
  let first = true;
  while (at < all.length) {
    if (all[at]?.is === 'and') {
      at++;
      continue;
    }
    // which days
    const days: number[] = [];
    let last: number | undefined;
    for (let through = false; ; ) {
      const one = all[at];
      if (one?.is !== 'days') break;
      const from = one.days[0] as number;
      if (through && last !== undefined)
        for (let d = (last + 1) % 7; d !== from; d = (d + 1) % 7) days.push(d);
      days.push(...one.days);
      last = one.days.at(-1);
      at++;
      const next = all[at];
      if ((next?.is !== 'to' && next?.is !== 'and') || all[at + 1]?.is !== 'days') break;
      through = next.is === 'to';
      at++;
    }
    // "9 to 5, Sundays closed": without a day it is every day, and only at the start
    if (!days.length && !first) return undefined;
    // when on those days
    const token = all[at];
    let spans: Span[] = [];
    if (token?.is === 'closed') at++;
    else if (token?.is === 'open') {
      spans = [['00:00', '24:00']];
      at++;
    } else {
      const said: Stretch[] = [];
      while (true) {
        const [from, to, end] = [all[at], all[at + 1], all[at + 2]];
        if (from?.is !== 'time' || to?.is !== 'to' || end?.is !== 'time') return undefined;
        said.push([from, end]);
        at += 3;
        if (all[at]?.is === 'and' && all[at + 1]?.is === 'time') at++;
        else break;
      }
      const read = day(said, sure);
      if (!read) return undefined;
      spans = read;
    }
    if (at < all.length && all[at]?.is !== 'and' && all[at]?.is !== 'days') return undefined;
    for (const n of days.length ? days : EVERY) week[n] = spans.map((one) => [...one] as Span);
    first = false;
  }
  return first ? undefined : week;
}

function dayOf(said: unknown): Span[] | undefined {
  if (typeof said === 'string')
    return NAMED.test(said.toLowerCase()) ? undefined : weekIn(said)?.[0];
  if (!Array.isArray(said)) return undefined;
  const all = said.map((one) =>
    Array.isArray(one) && one.length === 2 && one.every((time) => typeof time === 'string')
      ? weekIn(`${one[0]} - ${one[1]}`)?.[0]?.[0]
      : undefined,
  );
  return all.every((one) => one !== undefined) ? (all as Span[]) : undefined;
}

function eachDay(said: readonly unknown[]): Week | undefined {
  const week = said.map(dayOf);
  return week.every((day) => day !== undefined) ? (week as Week) : undefined;
}
