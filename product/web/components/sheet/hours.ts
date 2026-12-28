import type { Facts } from '@hrizzup/page';

type Hours = NonNullable<Facts['hours']>;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const spans = (day: readonly [string, string][]): string =>
  !Array.isArray(day) || day.length === 0
    ? 'Closed'
    : day.map(([from, to]) => `${from} to ${to}`).join(', ');

/** The week as people write it on a door: days with the same hours in one line. */
export function weekLines(week: Hours['week']): { days: string; hours: string }[] {
  const lines: { from: number; to: number; hours: string }[] = [];
  for (let day = 0; day < 7; day += 1) {
    const hours = spans(week[day] ?? []);
    const last = lines.at(-1);
    if (last && last.hours === hours) last.to = day;
    else lines.push({ from: day, to: day, hours });
  }
  return lines.map(({ from, to, hours }) => ({
    days:
      from === to
        ? (DAYS[from] as string)
        : from === 0 && to === 6
          ? 'Every day'
          : `${DAYS[from]} ${to === from + 1 ? 'and' : 'to'} ${DAYS[to]}`,
    hours,
  }));
}

const minutes = (time: string): number => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return h * 60 + m;
};

/**
 * Whether it is open at a moment told as the owner's own weekday (0 is Monday) and minute of the day. Hours that run past midnight
 * ("22:00" to "02:00") belong to the day they begin on.
 */
export function openAt(
  week: Hours['week'],
  day: number,
  minute: number,
):
  | { open: true; until: string }
  | { open: false; next?: { day: number; from: string; ahead: number } } {
  const of = (one: number) => {
    const hours = week[((one % 7) + 7) % 7];
    return Array.isArray(hours) ? hours : [];
  };
  for (const [from, to] of of(day)) {
    const [a, b] = [minutes(from), minutes(to)];
    if (minute >= a && (b <= a || minute < b)) return { open: true, until: to };
  }
  for (const [from, to] of of(day - 1)) {
    if (minutes(to) <= minutes(from) && minute < minutes(to)) return { open: true, until: to };
  }
  for (let ahead = 0; ahead < 8; ahead += 1) {
    const next = of(day + ahead)
      .filter(([from]) => ahead > 0 || minutes(from) > minute)
      .sort((x, y) => minutes(x[0]) - minutes(y[0]))[0];
    if (next) return { open: false, next: { day: (day + ahead) % 7, from: next[0], ahead } };
  }
  return { open: false };
}

/** The line beside the hours. */
export function openLine(week: Hours['week'], day: number, minute: number): string {
  const now = openAt(week, day, minute);
  if (now.open) return `Open now, until ${now.until}`;
  if (!now.next) return 'Closed';
  const when =
    now.next.ahead === 0
      ? 'today'
      : now.next.ahead === 1
        ? 'tomorrow'
        : now.next.ahead === 7
          ? `next ${DAYS[now.next.day]}`
          : DAYS[now.next.day];
  return `Closed now. Opens ${when} at ${now.next.from}`;
}

const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

/** "28 December 2026", from "2026-12-28". Anything else is given back as it came. */
export function dayLine(day: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  const month = parts && MONTHS[Number(parts[2]) - 1];
  return parts && month ? `${Number(parts[3])} ${month} ${parts[1]}` : day;
}
