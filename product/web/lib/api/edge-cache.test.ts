import { afterEach, describe, expect, it, vi } from 'vitest';
import { refreshEdge } from './edge-cache.ts';

/**
 * Clearing the edge's copies of a public read (edge-cache.ts), with Vercel's purge stood in for.
 */

afterEach(() => {
  vi.useRealTimers();
});

describe('refreshing the edge', () => {
  it("marks every copy with the read's tag stale", async () => {
    const invalidate = vi.fn().mockResolvedValue(undefined);
    await refreshEdge(['auth-settings'], invalidate);
    expect(invalidate).toHaveBeenCalledWith(['auth-settings']);
  });

  it('never fails the change that asked for it', async () => {
    await expect(
      refreshEdge(['auth-settings'], vi.fn().mockRejectedValue(new Error('purge failed'))),
    ).resolves.toBeUndefined();
    await expect(
      refreshEdge(['auth-settings'], () => {
        throw new Error('no purge here');
      }),
    ).resolves.toBeUndefined();
  });

  it('answers within a second and a half even when the edge is slow to take it', async () => {
    vi.useFakeTimers();
    const refreshed = refreshEdge(['auth-settings'], () => new Promise<void>(() => {}));
    await vi.advanceTimersByTimeAsync(1500);
    await expect(refreshed).resolves.toBeUndefined();
  });
});
