/** A page to try things on: it stays in the browser of whoever tries it, and its id says so (here.ts). */
const TRIAL = 'p_trial';

export const isTrial = (id: unknown): id is string =>
  typeof id === 'string' && id.startsWith(TRIAL);
export const trialId = (which: string) => TRIAL + which.slice(0, 7).padEnd(7, '0');
