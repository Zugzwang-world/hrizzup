/** Why a call wasn't done. Each comes with one plain line for the person. */
export const WHYS = [
  'shape',
  'locked',
  'gone',
  'full',
  'busy',
  'not-yours',
  'sign-in',
  'slow-down',
  'not-here',
  'broken',
] as const;
export type Why = (typeof WHYS)[number];

/** Thrown by a call to refuse, with the line the person reads. */
export class Refusal extends Error {
  readonly why: Why;
  readonly says: string;
  constructor(why: Why, says: string) {
    super(says);
    this.name = 'Refusal';
    this.why = why;
    this.says = says;
  }
}

export const isGone = () => new Refusal('gone', 'This page is gone.');
export const isNotYours = () => new Refusal('not-yours', 'This page belongs to somebody else.');
export const isNotHere = () => new Refusal('not-here', "This isn't ready yet.");
