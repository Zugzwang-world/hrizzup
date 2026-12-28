import { describe, expect, it, vi } from 'vitest';

const load = vi.fn();
vi.mock('@hrizzup/shelf/load', () => ({ load }));

const { fetchKnown, knownOf } = await import('./known.ts');
const { called, calledUp } = await import('./called.ts');
const { recordOf } = await import('./records.ts');

const oven = { is: 'small/eleven-left', ver: 1 };
const bells = { is: 'small/bell-plate', ver: 1 };

describe('what the shelf says about an element', () => {
  it('is fetched once for each kind, and never for the page’s own things', async () => {
    load.mockImplementation(async (is: string) => ({ name: is, fill: {}, look: {}, starts: [] }));
    expect(await fetchKnown([oven, oven, { is: 'own/words', ver: 1 }])).toBe(true);
    expect(load.mock.calls).toEqual([['small/eleven-left', 1]]);
    expect(await fetchKnown([oven])).toBe(false);
    expect(load).toHaveBeenCalledTimes(1);
    expect(recordOf(oven)?.name).toBe('small/eleven-left');
  });

  it('is asked for again after a broken line', async () => {
    load.mockReset().mockRejectedValueOnce(new Error('no line'));
    expect(await fetchKnown([bells])).toBe(false);
    expect(knownOf(bells)).toBeUndefined();
    expect(called(bells)).toBe('it');
    load.mockResolvedValueOnce({ name: 'Ring the right one', fill: {}, look: {}, starts: [] });
    expect(await fetchKnown([bells])).toBe(true);
    expect(called(bells)).toBe('“Ring the right one”');
    expect(calledUp(bells)).toBe('Ring the right one');
  });
});
