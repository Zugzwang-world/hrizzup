/**
 * What Postgres's `jsonb` text would measure, without asking it (design, section 8.2).
 *
 * `identity._settings_ok` refuses settings whose `octet_length(s::text)` is over 32,768. `jsonb`'s text is
 * `{"k": v, "l": w}` and `[a, b]` (a comma and a space between members, a colon and a space inside one), a
 * string with `"` `\` and the short escapes written as two characters, any other control character below U+0020
 * as six (`\u0001`), everything else as it is, and a number as `numeric` prints it. `jsonbTextBytes` adds that
 * up for a value that is plain JSON (see `notJsonPaths`): a number must be one `JSON.stringify` writes without
 * an exponent, since `1e21` is five characters to JavaScript and 22 to Postgres.
 */

/** The UTF-8 length of one string as `jsonb` prints it, quotes included. */
function stringBytes(value: string): number {
  let bytes = 2;
  for (const char of value) {
    const code = char.codePointAt(0) as number;
    if (
      char === '"' ||
      char === '\\' ||
      code === 8 ||
      code === 9 ||
      code === 10 ||
      code === 12 ||
      code === 13
    ) {
      bytes += 2;
    } else if (code < 0x20) {
      bytes += 6;
    } else if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code < 0x10000) {
      bytes += 3;
    } else {
      bytes += 4;
    }
  }
  return bytes;
}

/** `octet_length(x::text)` of the `jsonb` made from this plain JSON value. */
export function jsonbTextBytes(value: unknown): number {
  if (value === null) return 4;
  if (value === true) return 4;
  if (value === false) return 5;
  if (typeof value === 'number') return JSON.stringify(value).length;
  if (typeof value === 'string') return stringBytes(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return 2;
    let bytes = 2 + 2 * (value.length - 1);
    for (const item of value) bytes += jsonbTextBytes(item);
    return bytes;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as { [name: string]: unknown });
    if (entries.length === 0) return 2;
    let bytes = 2 + 2 * (entries.length - 1);
    for (const [name, item] of entries) bytes += stringBytes(name) + 2 + jsonbTextBytes(item);
    return bytes;
  }
  throw new TypeError('jsonbTextBytes takes plain JSON');
}
