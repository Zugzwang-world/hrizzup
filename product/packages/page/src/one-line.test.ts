import { expect, it } from 'vitest';
import { oneLine } from './one-line.ts';

it.each([
  ['Ada ', 'Ada'],
  ['  Ada\nLovelace\t', 'Ada Lovelace'],
  ['Zero\u200bwidth \u202eturned', 'Zerowidth turned'],
  ['علی\u200cرضا', 'علیرضا'],
  ['👩\u200d🍳 bakes ❤\ufe0f', '👩\u200d🍳 bakes ❤\ufe0f'],
  ['a\u200db \u200d', 'ab'],
  ['\u3164', ''],
  ['สวัสดี ครับ', 'สวัสดี ครับ'],
])('makes one line of %j', (text, line) => {
  expect(oneLine(text)).toBe(line);
  expect(oneLine(line)).toBe(line);
});
