const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const MORE_LETTERS = `ABCDEFGHIJKLMNOPQRSTUVWXYZ${LETTERS}`;

/** Each kind of id: what it starts with, and how many letters or digits follow. */
const IDS = {
  thing: ['t_', 8],
  band: ['b_', 8],
  room: ['r_', 8],
  list: ['l_', 8],
  item: ['i_', 8],
  page: ['p_', 12],
  link: ['k_', 12],
  file: ['f_', 16],
  doc: ['d_', 16],
  step: ['s_', 16],
  /** What ties the steps of one gesture together (`of`). */
  turn: ['g_', 12],
} as const;

export type IdKind = keyof typeof IDS;

function letters(count: number, from: string): string {
  let out = '';
  const limit = 256 - (256 % from.length);
  while (out.length < count) {
    // Bytes at or over the limit are thrown away, so every letter is as likely as any other.
    for (const byte of crypto.getRandomValues(new Uint8Array(count * 2))) {
      if (byte < limit && out.length < count) out += from[byte % from.length];
    }
  }
  return out;
}

/** A new id of a kind: `newId('thing')` is `t_8k2m1p9q`. */
export function newId(kind: IdKind): string {
  const [start, count] = IDS[kind];
  return start + letters(count, LETTERS);
}

/** A code nobody can guess (22 letters: over 128 bits), for private links and gifts. */
export const newCode = (count = 22): string => letters(count, MORE_LETTERS);
