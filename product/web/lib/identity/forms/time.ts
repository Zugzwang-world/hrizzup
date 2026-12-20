/**
 * A moment the way every form of a page writes it (docs/design/identity-machine.md, sections 5.2 and 6): UTC, ISO 8601, with exactly
 * three decimals, as the API prints every time (`@hrizzup/api`'s `printedTime`, which this repeats because the forms import
 * the API's types only). The database writes the fraction as long as it needs to be (`…30Z`, `….3Z`, `….123456Z`); this pads it with
 * zeros or cuts it at the third digit, and never rounds, so a moment is never printed later than it was stored. Text that isn't a
 * moment in UTC comes back as it came (it can't happen: the database writes every one).
 */

const ANY_TIME = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(?:\.(\d+))?Z$/;

export function threeDecimals(time: string): string {
  const found = ANY_TIME.exec(time);
  if (!found) return time;
  const [, head, fraction] = found;
  return `${head}.${(fraction ?? '').padEnd(3, '0').slice(0, 3)}Z`;
}
