/** A date as a person writes it into a `date` slot: `YYYY-MM-DD`, a real calendar day, the year 1900 to 2100. */
export function dateOk(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2100) return false;
  const time = new Date(Date.UTC(year, month - 1, day));
  return (
    time.getUTCFullYear() === year && time.getUTCMonth() === month - 1 && time.getUTCDate() === day
  );
}
