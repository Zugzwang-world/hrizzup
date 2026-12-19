/**
 * How the console writes times. They are shown in India time (the database keeps them in UTC; screens
 * show them in India time).
 */

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sept',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * A moment as people read it, in India time: "10 Nov 2026, 6:00 pm IST". Plain arithmetic, never the
 * browser's locale formatting (a page that shows a time then never makes the browser load its
 * locale data while the page is loading: the Speed check's busy time). India has been at UTC+05:30,
 * with no daylight saving, since 1945.
 */
export function indiaTime(iso: string): string {
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) throw new RangeError('Invalid time value');
  const t = new Date(ms + 330 * 60_000);
  const h = t.getUTCHours();
  return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}, ${h % 12 || 12}:${String(t.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'} IST`;
}
