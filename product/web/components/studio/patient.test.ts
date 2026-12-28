import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { patient } from './patient.ts';

describe('a part that comes later', () => {
  let here = true;
  const window = new EventTarget();
  beforeEach(() => {
    here = true;
    vi.useFakeTimers();
    vi.stubGlobal('window', window);
    vi.stubGlobal('navigator', {
      get onLine() {
        return here;
      },
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('is asked for again after a short fault', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('gone')).mockResolvedValue('here');
    const comes = patient(load);
    await vi.advanceTimersByTimeAsync(400);
    await expect(comes).resolves.toBe('here');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('waits for the connection, however long it takes', async () => {
    here = false;
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('here');
    const comes = patient(load);
    await vi.advanceTimersByTimeAsync(600_000);
    expect(load).toHaveBeenCalledTimes(1);
    here = true;
    window.dispatchEvent(new Event('online'));
    await expect(comes).resolves.toBe('here');
  });

  it('fails when it has gone for good', async () => {
    const load = vi.fn().mockRejectedValue(new Error('gone'));
    const comes = expect(patient(load)).rejects.toThrow('gone');
    await vi.advanceTimersByTimeAsync(5_000);
    await comes;
    expect(load).toHaveBeenCalledTimes(3);
  });
});
