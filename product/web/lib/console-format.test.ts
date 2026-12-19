import { afterEach, describe, expect, it, vi } from 'vitest';
import { indiaTime } from './console-format.ts';

// The browser's own locale formatting, as the console used it before its times were written by plain
// arithmetic: the reference every formatter's output is compared with, to the character.
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const referenceTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

describe("the console's times", () => {
  afterEach(() => vi.restoreAllMocks());

  it("use none of the browser's locale formatting: not when the module loads, not when a time is shown", async () => {
    vi.resetModules();
    const spies = [
      vi.spyOn(Intl, 'DateTimeFormat'),
      vi.spyOn(Intl, 'NumberFormat'),
      vi.spyOn(Number.prototype, 'toLocaleString'),
      vi.spyOn(BigInt.prototype, 'toLocaleString'),
      vi.spyOn(Date.prototype, 'toLocaleString'),
      vi.spyOn(Date.prototype, 'toLocaleDateString'),
      vi.spyOn(Date.prototype, 'toLocaleTimeString'),
    ];
    const fresh = await import('./console-format.ts');
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
    expect(fresh.indiaTime('2026-11-10T12:30:00Z')).toMatch(/^10 Nov 2026, 6:00\s?pm IST$/i);
    expect(fresh.indiaTime('2026-11-10T12:30:00Z')).toBe(fresh.indiaTime('2026-11-10T12:30:00Z'));
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();
  });
});

describe('India time, written by plain arithmetic', () => {
  it.each([
    ['2026-11-10T12:30:00Z', '10 Nov 2026, 6:00 pm IST'],
    ['2026-01-01T18:30:00Z', '2 Jan 2026, 12:00 am IST'],
    ['2026-01-01T06:29:59Z', '1 Jan 2026, 11:59 am IST'],
    ['2026-01-01T06:30:00Z', '1 Jan 2026, 12:00 pm IST'],
    ['2026-12-31T18:29:00Z', '31 Dec 2026, 11:59 pm IST'],
    ['2026-03-09T03:35:00Z', '9 Mar 2026, 9:05 am IST'],
    ['2026-09-05T06:30:00Z', '5 Sept 2026, 12:00 pm IST'],
  ])('writes %s as %s, with plain spaces', (utc, shown) => {
    expect(indiaTime(utc)).toBe(shown);
  });

  it('refuses text that is not a time, as the browser did', () => {
    expect(() => indiaTime('not a time')).toThrow(RangeError);
    expect(() => indiaTime('')).toThrow(RangeError);
  });

  it("is what the browser's own formatting writes, for 5,000 instants from 1970 to 2199", () => {
    const random = seeded(20261118);
    const from = Date.UTC(1970, 0, 1);
    const to = Date.UTC(2199, 11, 31);
    for (let i = 0; i < 5000; i++) {
      const moment = new Date(from + Math.floor(random() * (to - from)));
      expect(indiaTime(moment.toISOString())).toBe(`${referenceTime.format(moment)} IST`);
    }
  });

  it("is what the browser's own formatting writes, every minute around midnight and noon in India", () => {
    for (const day of ['2026-01-01', '2026-02-28', '2026-09-05', '2026-12-31', '2028-02-29']) {
      for (const hour of ['18', '06']) {
        for (let minute = 28; minute <= 32; minute++) {
          for (const seconds of ['00', '30', '59']) {
            const iso = `${day}T${hour}:${minute}:${seconds}Z`;
            expect(indiaTime(iso)).toBe(`${referenceTime.format(new Date(iso))} IST`);
          }
        }
      }
    }
  });
});
