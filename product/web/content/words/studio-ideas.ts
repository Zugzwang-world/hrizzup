/** Every line of the guiding: the idea on the page, the four in the drawer, and what is known about somebody. */
export const ideas = {
  title: 'Ideas',
  about: (what: string) => `Ideas for ${what}`,
  put: 'Put it on',
  later: 'Not now',
  never: 'Never',
  neverSays: 'You won’t see that one again.',
  leave: 'Leave it as it is',
  onPage: 'Look at it on the page',
  others: 'Four others',
  none: 'Nothing to add just now',
  noneSays: 'Put something new on the page, and new ideas come with it.',
  tells: (what: string) => `Now your page tells ${what}.`,
  crossOut: 'Cross it out',
  photo: 'Choose a photo',
  lines: 'One in each line',
  here: 'An idea for this place',
  knows: {
    title: 'What it knows about you',
    says: 'Only what stands on your page. Cross out what’s wrong.',
    nothing: 'Nothing yet. It reads only what you put on your page.',
    off: (line: string) => `Cross out: ${line}`,
    offed: 'Crossed out.',
    learn: 'Learn from my page',
    learnSays:
      'When you publish, Hrizzup notes how the page is put together, in words from a fixed list: “a picture beside a list”. Never your words, pictures, names or links.',
  },
};
