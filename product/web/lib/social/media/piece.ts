/** A read of a stored object, as the bucket answers it: `length` is what this answer carries, `range` its `Content-Range`. */
export type MediaRead = {
  status: 200 | 206 | 416;
  type: string;
  length: number;
  range?: string;
  body: ReadableStream<Uint8Array> | null;
};

/**
 * One simple piece as `Range` writes it (`bytes=0-1`, `bytes=5-`, `bytes=-500`), or null for everything else: several pieces at once, a
 * piece that ends before it begins, nonsense. Those are answered with the whole file, as the standard allows.
 */
export function simpleRange(range: string | null): string | null {
  const found = /^bytes=(\d{0,15})-(\d{0,15})$/.exec(range?.trim() ?? '');
  if (!found) return null;
  const [, first = '', last = ''] = found;
  if (first === '' && last === '') return null;
  if (first !== '' && last !== '' && Number(last) < Number(first)) return null;
  return `bytes=${first}-${last}`;
}

/** Which bytes a simple range means in a file of this size, both ends counted. */
function pieceOf(range: string, bytes: number): [number, number] | 'outside' {
  const [first = '', last = ''] = range.slice('bytes='.length).split('-');
  if (first === '') {
    const count = Math.min(Number(last), bytes);
    return count === 0 ? 'outside' : [bytes - count, bytes - 1];
  }
  const from = Number(first);
  return from >= bytes
    ? 'outside'
    : [from, last === '' ? bytes - 1 : Math.min(Number(last), bytes - 1)];
}

/** What a bucket would answer for a file whose bytes lie elsewhere (a folder, memory): the whole, or the piece asked for. */
export function pieceFrom(
  bytes: number,
  type: string,
  range: string | null,
  read: (from: number, to: number) => ReadableStream<Uint8Array>,
): MediaRead {
  const simple = simpleRange(range);
  const piece = simple === null ? null : pieceOf(simple, bytes);
  if (piece === 'outside') {
    return { status: 416, type: '', length: 0, range: `bytes */${bytes}`, body: null };
  }
  const [from, to] = piece ?? [0, bytes - 1];
  return {
    status: piece ? 206 : 200,
    type,
    length: to - from + 1,
    ...(piece ? { range: `bytes ${from}-${to}/${bytes}` } : {}),
    body: bytes === 0 ? null : read(from, to),
  };
}
