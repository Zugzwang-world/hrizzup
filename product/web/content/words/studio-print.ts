/** The studio's screen to print from. What stands on the paper itself is in `print.ts`. */
export const paperWords = {
  title: 'Print it',
  says: 'A flyer for the wall, or cards to give away. Whoever points a phone at the code lands on your page.',
  which: 'Which link does the code open?',
  whichSays: 'The paper shows only what that link shows.',
  notLive: 'Your page isn’t live yet, so the code on the paper leads nowhere. Publish it first.',
  old: 'You changed something since you last published. The paper shows what people find now.',
  publish: 'Publish it',
  how: 'Your browser’s print window opens. Print from there, or choose “Save as PDF” to keep it.',
  file: { flyer: 'flyer', cards: 'cards', card: 'card' },
} as const;
