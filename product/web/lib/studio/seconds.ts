import { readMp3, TAIL_BYTES, trailerLength } from '@/lib/social/media/mp3.ts';

/**
 * How long a sound plays, read from the file itself, or undefined where it doesn't say: a recording made in a browser often leaves it
 * out. Nothing is refused for it, since only a line beside the sound needs it.
 */
export async function secondsOf(bytes: Uint8Array, type: string): Promise<number | undefined> {
  const read = READERS[type];
  if (!read) return undefined;
  try {
    const long = await read(bytes, new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    return Number.isFinite(long) && long > 0 && long < 36_000
      ? Math.round(long * 10) / 10
      : undefined;
  } catch {
    // Cut off, or written by nobody we know.
    return undefined;
  }
}

type Reader = (bytes: Uint8Array, view: DataView) => number | Promise<number>;
const NONE = Number.NaN;

const placeOf = (bytes: Uint8Array, word: string, from = 0): number =>
  Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).indexOf(word, from, 'latin1');
const lastOf = (bytes: Uint8Array, word: string): number =>
  Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).lastIndexOf(
    word,
    undefined,
    'latin1',
  );

const READERS: Readonly<Record<string, Reader>> = {
  'audio/wav'(bytes, view) {
    let each = NONE;
    // One part after another: four letters, then how long it is.
    for (let at = 12; at + 8 <= bytes.length; ) {
      const name = String.fromCharCode(...bytes.subarray(at, at + 4));
      const long = view.getUint32(at + 4, true);
      if (name === 'fmt ') each = view.getUint32(at + 16, true);
      if (name === 'data') return Math.min(long, bytes.length - at - 8) / each;
      at += 8 + long + (long % 2);
    }
    return NONE;
  },
  'audio/mpeg': async (bytes) => {
    const trailer = trailerLength(bytes.subarray(-TAIL_BYTES));
    async function* once() {
      yield bytes;
    }
    return (await readMp3(once(), bytes.length, trailer)).durationMs / 1000;
  },
  'audio/mp4'(bytes, view) {
    const at = placeOf(bytes, 'mvhd');
    if (at < 0) return NONE;
    return view.getUint8(at + 4) === 1
      ? Number(view.getBigUint64(at + 28)) / view.getUint32(at + 24)
      : view.getUint32(at + 20) / view.getUint32(at + 16);
  },
  'audio/ogg'(bytes, view) {
    const last = lastOf(bytes, 'OggS');
    const samples = Number(view.getBigUint64(last + 6, true));
    const opus = placeOf(bytes, 'OpusHead');
    if (opus >= 0) return (samples - view.getUint16(opus + 10, true)) / 48_000;
    const vorbis = placeOf(bytes, '\u0001vorbis');
    return vorbis < 0 ? NONE : samples / view.getUint32(vorbis + 12, true);
  },
  'audio/webm'(bytes, view) {
    // The length stands in the first few hundred bytes, in thousandths of a second, as a small or a large float.
    const head = Buffer.from(bytes.subarray(0, 4096));
    const at = head.indexOf(Uint8Array.of(0x44, 0x89));
    if (at < 0) return NONE;
    const size = view.getUint8(at + 2);
    if (size === 0x88) return view.getFloat64(at + 3) / 1000;
    return size === 0x84 ? view.getFloat32(at + 3) / 1000 : NONE;
  },
};
