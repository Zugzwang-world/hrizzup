import { CursorError, encodeCursor } from '@hrizzup/social/cursor';
import { ORPCError } from '@orpc/server';
import { describe, expect, it } from 'vitest';
import { cursorFrom, nextFrom } from './paging.ts';

const ID = '01a1a57b-8ca0-7c96-8905-93eb7d0b0d54';

describe('turning a cursor into the database’s key', () => {
  it('answers null when no cursor was sent', () => {
    expect(cursorFrom('last', undefined)).toBeNull();
    expect(cursorFrom('last', null)).toBeNull();
  });

  it('answers the key inside a cursor of the list’s own kind', () => {
    expect(cursorFrom('last', encodeCursor('last', ID))).toBe(ID);
  });

  it('refuses anything that is not that list’s cursor with a 400 and one issue, on `cursor`', () => {
    const refused = (text: string) => {
      try {
        cursorFrom('last', text);
      } catch (error) {
        return error;
      }
      throw new Error(`${text} was taken as a cursor`);
    };
    for (const text of [
      'not a cursor',
      '',
      '{"i":"01a1a57b-8ca0-7c96-8905-93eb7d0b0d54"}',
      ID.toUpperCase(),
      'a'.repeat(200),
    ]) {
      const error = refused(text);
      expect(error, text).toBeInstanceOf(ORPCError);
      expect(error, text).toMatchObject({
        code: 'BAD_REQUEST',
        status: 400,
        data: { issues: [{ path: 'cursor' }] },
      });
    }
  });
});

describe('turning the database’s key into the cursor handed out', () => {
  it('answers null on the last page, and the cursor otherwise, which comes back as the same key', () => {
    expect(nextFrom('last', null)).toBeNull();
    expect(nextFrom('last', undefined)).toBeNull();
    const cursor = nextFrom('last', ID);
    expect(cursor).toBe(encodeCursor('last', ID));
    expect(cursorFrom('last', cursor)).toBe(ID);
  });

  it('stays a plain error, which the route answers as a 500, for a key the database should never make', () => {
    let error: unknown;
    try {
      nextFrom('last', 'not a UUID');
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(CursorError);
    expect(error).not.toBeInstanceOf(ORPCError);
  });
});
