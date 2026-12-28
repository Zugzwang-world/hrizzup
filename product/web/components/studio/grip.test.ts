import { expect, it, vi } from 'vitest';
import { grip, liftWithGrip } from './grip.ts';

it('goes on holding what a quick hand took before the code for it was there', async () => {
  const held = { move: vi.fn(), drop: vi.fn(), cancel: vi.fn() };
  const lift = vi.fn(() => held);
  const event = {} as Event;

  const early = liftWithGrip(lift);
  early?.move(10, 20, event);
  early?.move(30, 40, event);
  expect(lift).not.toHaveBeenCalled();
  const dropped = liftWithGrip(() => {
    throw new Error('It was let go before it could be lifted');
  });
  dropped?.drop();

  await vi.waitFor(() => expect(lift).toHaveBeenCalledOnce());
  expect(held.move.mock.calls).toEqual([[30, 40, event]]);
  early?.move(50, 60, event);
  early?.drop();
  expect(held.move).toHaveBeenLastCalledWith(50, 60, event);
  expect(held.drop).toHaveBeenCalledOnce();

  // From then on it is there at once.
  expect(grip()).toBeDefined();
  expect(liftWithGrip(() => held)).toBe(held);
});
