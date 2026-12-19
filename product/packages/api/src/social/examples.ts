import { adminExamples } from './admin.examples.ts';
import { agentsExamples } from './agents.examples.ts';
import { type CallExamples, joinExamples } from './kit.ts';
import { mediaExamples } from './media.examples.ts';

/**
 * Social's examples, every call's input and answer, by its dotted name: joined from each area's own
 * file, built from the JSON in `examples/`. The stand-in answers with them, the screens are built
 * against them, and `contract.test.ts` holds each to its call's own schema and fails on a call that
 * has none. Each area's named examples are in its own `<area>.examples.ts`.
 */
export const callExamples: CallExamples = joinExamples(
  adminExamples,
  agentsExamples,
  mediaExamples,
);

export * as admin from './admin.examples.ts';
export * as agents from './agents.examples.ts';
export * as media from './media.examples.ts';
