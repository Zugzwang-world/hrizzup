import { describe, expect, it } from 'vitest';
import { pieceFrom, simpleRange } from './piece.ts';

const file = Uint8Array.from({ length: 100 }, (_, at) => at);
const asked = async (range: string | null) => {
  const { body, ...rest } = pieceFrom(100, 'audio/mpeg', range, (from, to) =>
    new Blob([file.slice(from, to + 1)]).stream(),
  );
  const bytes = body ? [...new Uint8Array(await new Response(body).arrayBuffer())] : [];
  return { ...rest, first: bytes[0], last: bytes.at(-1), sent: bytes.length };
};

describe('a piece of a file', () => {
  it.each([
    ['bytes=0-1', 'bytes 0-1/100', 0, 1],
    ['bytes=5-', 'bytes 5-99/100', 5, 99],
    ['bytes=-10', 'bytes 90-99/100', 90, 99],
    ['bytes=-500', 'bytes 0-99/100', 0, 99],
    ['bytes=90-500', 'bytes 90-99/100', 90, 99],
    [' bytes=99-99 ', 'bytes 99-99/100', 99, 99],
  ])('%s is %s', async (range, says, first, last) => {
    const length = last - first + 1;
    expect(await asked(range)).toEqual({
      status: 206,
      type: 'audio/mpeg',
      range: says,
      length,
      first,
      last,
      sent: length,
    });
  });

  it.each([null, '', 'bytes=5-2', 'bytes=0-1,5-6', 'bytes=-', 'bytes=a-b', 'items=0-1', '0-1'])(
    'the whole file for %j',
    async (range) => {
      expect(simpleRange(range)).toBeNull();
      expect(await asked(range)).toMatchObject({ status: 200, length: 100, sent: 100 });
    },
  );

  it.each(['bytes=100-', 'bytes=100-200', 'bytes=-0'])(
    'nothing past the end: %s',
    async (range) => {
      expect(await asked(range)).toMatchObject({ status: 416, range: 'bytes */100', sent: 0 });
    },
  );

  it('an empty file has no body', () => {
    const read = () => {
      throw new Error('There is nothing to read');
    };
    expect(pieceFrom(0, 'text/css', null, read)).toMatchObject({ status: 200, length: 0 });
  });
});
