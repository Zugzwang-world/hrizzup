/**
 * Work that takes long is written as a generator that stops between two stretches of it, so that a server can see to others in between.
 * This is for whoever has nobody waiting: all of it at once.
 */
export function atOnce<T>(work: Generator<void, T>): T {
  for (;;) {
    const step = work.next();
    if (step.done) return step.value;
  }
}
