import { describe, expect, it } from 'vitest';
import {
  CURSOR_MESSAGE,
  CursorError,
  decodeCursor,
  encodeCursor,
  MAX_CURSOR_LENGTH,
  nextCursor,
} from './cursor.ts';

const ID = '01a1e8e0-a980-7b94-99cf-b43959d7d740';

/** Text as base64url JSON, the way a client could make one by hand. */
function handMade(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function refused(text: unknown) {
  expect(() => decodeCursor('last', text)).toThrow(CursorError);
}

describe('the last-ID cursor', () => {
  it('is the last ID itself, and decodes to the key it was made from', () => {
    const text = encodeCursor('last', ID);
    expect(text).toBe(ID);
    expect(decodeCursor('last', text)).toBe(ID);
    expect(text.length).toBeLessThanOrEqual(MAX_CURSOR_LENGTH);
  });

  it('gives null for the last page', () => {
    expect(nextCursor('last', null)).toBeNull();
    expect(nextCursor('last', undefined)).toBeNull();
    expect(nextCursor('last', ID)).toBe(ID);
  });

  it('refuses anything that is not a UUID in lower case', () => {
    refused('not a uuid');
    refused(ID.toUpperCase());
    refused(`${ID} `);
    refused(`${ID}x`);
    refused(handMade({ i: ID }));
    refused('');
  });

  it('refuses what is not text, and text of 200 characters or more', () => {
    for (const bad of [undefined, null, 5, {}, [ID], true]) refused(bad);
    refused('a'.repeat(MAX_CURSOR_LENGTH + 1));
    expect(() => decodeCursor('last', ID.repeat(10))).toThrow(CursorError);
  });

  it('answers the one message for the issue on `cursor`', () => {
    expect(() => decodeCursor('last', 'x')).toThrow(CURSOR_MESSAGE);
  });

  it('refuses to make a cursor from a key that is not an ID', () => {
    expect(() => encodeCursor('last', 'x')).toThrow(CursorError);
    expect(() => encodeCursor('last', ID.toUpperCase())).toThrow(CursorError);
    expect(() => encodeCursor('last', 5 as never)).toThrow(CursorError);
  });

  it('refuses a kind of list it was not made for', () => {
    expect(() => encodeCursor('top' as never, ID as never)).toThrow(CursorError);
    expect(() => decodeCursor('top' as never, ID)).toThrow(CursorError);
  });
});
