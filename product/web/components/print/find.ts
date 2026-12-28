import 'server-only';
import { examples } from '@/examples/index.ts';
import type { Example } from '@/examples/make.ts';
import { currentEnvironment, signInTestEnabled } from '@/lib/env.ts';
import { emptiest, fullest } from './odd.ts';

/** The page `?of=` names: an example, or one of the two odd ones wherever the sandbox is open. None on production. */
export function found(word: unknown): Example | undefined {
  if (currentEnvironment() === 'production') return undefined;
  const odd = signInTestEnabled() ? [fullest, emptiest] : [];
  return [...examples, ...odd].find((one) => one.word === word);
}
