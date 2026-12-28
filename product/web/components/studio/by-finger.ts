/** Whether somebody holds this in their hand, or works with a mouse: only the words differ. */
export const byFinger = (): boolean => window.matchMedia('(pointer: coarse)').matches;
