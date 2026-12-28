/** Days in words, the same on every machine: nothing here asks the browser which country it is in. */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS =
  'January February March April May June July August September October November December'.split(
    ' ',
  );

export const dayOf = (at: string): string => {
  const day = new Date(at);
  return `${DAYS[day.getDay()]}, ${day.getDate()} ${MONTHS[day.getMonth()]}`;
};

const start = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate()).getTime();
const two = (n: number) => String(n).padStart(2, '0');

/** "14:05" today, "Yesterday", the weekday this week, then the date. */
export const whenOf = (at: string, now = new Date()): string => {
  const day = new Date(at);
  if (Number.isNaN(day.getTime())) return '';
  const ago = Math.round((start(now) - start(day)) / 86_400_000);
  if (ago <= 0) return `${two(day.getHours())}:${two(day.getMinutes())}`;
  if (ago === 1) return 'Yesterday';
  if (ago < 7) return DAYS[day.getDay()] ?? '';
  const year = day.getFullYear() === now.getFullYear() ? '' : ` ${day.getFullYear()}`;
  return `${day.getDate()} ${MONTHS[day.getMonth()]}${year}`;
};

/** Today as a field for days wants it, on this person's own clock. */
export const today = (now = new Date()): string =>
  `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
