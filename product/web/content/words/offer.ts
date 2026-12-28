/** Every line of "Let others use this". */
export const offer = {
  title: 'Let others use this',
  about:
    'Somebody likes how your page looks, and begins theirs with it. What you wrote and the pictures you put there stay with you.',
  /** On the marketplace, under everything else. */
  ask: 'Something of yours could stand here.',
  start: 'Let others use how your page looks',
  shown: 'This is what others get',
  goes: 'Goes along',
  goesWith:
    'Your colours, your typeface, your background, and how your letters and pictures are set.',
  /** The photo behind the page is the owner's. */
  goesWithout: 'Your colours, your typeface, and how your letters and pictures are set.',
  stays: 'Stays with you',
  staysWith: 'Every word and every picture, your lists, your links, and the people you met.',
  photo: 'The photo behind your page is yours too, so it stays. Its colours go along.',
  which: 'Which page?',
  name: 'What is it called?',
  nameHelp: 'Say what somebody sees, like “Chalk on a green door”.',
  nameWrong: 'It needs a name, so somebody can find it.',
  says: 'Who might like it?',
  saysHelp: 'One line. You can leave it out.',
  by: (name: string) => `Whoever takes it sees that it came from ${name}.`,
  /** For a page that has no name of its own yet. */
  byNobody: 'Whoever takes it sees which page it came from.',
  send: 'Let others use it',
  done: 'Thank you',
  doneSays: (name: string) =>
    `We look at “${name}” first. Then it stands in the marketplace, and your page stays as it is.`,
  toMarket: 'Back to the marketplace',
  toPage: 'To my page',
  none: 'There is no page of yours here yet',
  noneSays:
    'Make one, and how it looks can be somebody’s beginning. If you made one on another phone, sign in on “My page” first.',
  make: 'Make my page',
  coming: 'Fetching your page.',
  missed: 'Your page didn’t come.',
  safe: 'Nothing happened to it.',
  again: 'Try again',
  offline: 'There is no connection. Try again when it’s back.',
  /** The words that stand in for the owner's, in the look that is given away. */
  sample: {
    name: 'Your name here',
    line: 'And under it, what you want said first.',
    words:
      'Everything you write looks like this. Your pictures, your lists and your links take these colours too.',
    list: 'What you do',
    items: ['Something you make', 'Something you love', 'Something you’re proud of'],
  },
} as const;
