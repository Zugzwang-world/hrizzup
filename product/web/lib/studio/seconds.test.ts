import { describe, expect, it } from 'vitest';
import { secondsOf } from './seconds.ts';

const text = (value: string) => [...new TextEncoder().encode(value)];
const little = (value: number, bytes: number) =>
  Array.from({ length: bytes }, (_, at) => Math.floor(value / 256 ** at) % 256);
const big = (value: number, bytes: number) => little(value, bytes).reverse();
const from = (...parts: number[][]) => new Uint8Array(parts.flat());

const wave = (seconds: number, rate = 8000) =>
  from(
    [...text('RIFF'), ...little(36, 4), ...text('WAVE')],
    [...text('LIST'), ...little(3, 4), 1, 2, 3, 0],
    [...text('fmt '), ...little(16, 4), 1, 0, 1, 0, ...little(rate, 4), ...little(rate, 4)],
    [1, 0, 8, 0, ...text('data'), ...little(rate * seconds, 4)],
    new Array(rate * seconds).fill(128),
  );

describe('secondsOf', () => {
  it('reads each kind of sound we take', async () => {
    expect(await secondsOf(wave(2), 'audio/wav')).toBe(2);
    const mp4 = from(
      [0, 0, 0, 24, ...text('ftypM4A '), 0, 0, 0, 108, ...text('mvhd')],
      [0, 0, 0, 0, ...new Array(8).fill(0), ...big(600, 4), ...big(600 * 61.5, 4)],
    );
    expect(await secondsOf(mp4, 'audio/mp4')).toBe(61.5);
    const opus = from(
      [...text('OggS'), 0, 2, ...little(0, 8), ...text('OpusHead'), 1, 1, ...little(312, 2)],
      [...text('OggS'), 0, 4, ...little(48_000 * 3 + 312, 8)],
    );
    expect(await secondsOf(opus, 'audio/ogg')).toBe(3);
    const float = new Uint8Array(new Uint8Array(new Float64Array([4200]).buffer).reverse());
    const webm = from([0x1a, 0x45, 0xdf, 0xa3, 0x44, 0x89, 0x88, ...float]);
    expect(await secondsOf(webm, 'audio/webm')).toBe(4.2);
  });

  it('says nothing where a file does not, and never fails', async () => {
    for (const type of ['audio/wav', 'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/webm']) {
      expect(await secondsOf(from(text('RIFFxxxxWAVE and nothing')), type), type).toBeUndefined();
      expect(await secondsOf(new Uint8Array(), type), type).toBeUndefined();
    }
    expect(await secondsOf(wave(1), 'model/gltf-binary')).toBeUndefined();
    // A length that says forever isn't one.
    expect(await secondsOf(wave(1, 8000).fill(0, 40, 44), 'audio/wav')).toBeUndefined();
  });
});
