/** Every line of the Look drawer and the dials. */
export const words = {
  dials: {
    night: { label: 'Light', low: 'Day', high: 'Night' },
    messy: { label: 'Order', low: 'Straight', high: 'Loose' },
    loud: { label: 'Voice', low: 'Quiet', high: 'Loud' },
    worn: { label: 'Age', low: 'New', high: 'Worn' },
    middle: 'The middle is how it was made.',
    back: 'Back to the middle',
    at: (n: number, low: string, high: string) =>
      n === 50 ? 'As it was made' : `${Math.abs(n - 50) * 2} of 100 towards ${n < 50 ? low : high}`,
  },
  tabs: {
    label: 'What about its look',
    turn: 'Mood',
    colours: 'Colours',
    ground: 'Ground',
    titles: 'Titles',
    words: 'Words',
  },
  light: 'What time it is on your page',
  colours: {
    five: 'Its five colours',
    names: ['Ground', 'Paper', 'Words', 'Accent', 'Second accent'],
    photo: 'From one of your pictures',
    from: (what: string) => `The colours of ${what}`,
    picture: 'this picture',
    paints: 'Seen together somewhere',
    round: 'Turn light and dark around',
  },
  ground: { label: 'What it stands on', plain: 'Plain' },
  titles: { way: 'How titles are made', set: 'Their letters' },
  type: 'Written in',
  hand: 'Whose hand',
  handSays: 'Back in ten minutes',
  held: 'What holds your pictures',
} as const;
