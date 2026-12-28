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
    from: (what: string) => `The colours of “${what}”`,
    fromPicture: 'The colours of this picture',
    paints: 'Seen together somewhere',
    round: 'Turn light and dark around',
  },
  ground: { label: 'What it stands on', plain: 'Plain' },
  titles: {
    way: 'How titles are made',
    set: 'Their letters',
    /** Shown where the page's own name can't be drawn, or there is none yet. */
    sample: 'Good morning',
    cant: 'These letters only know the Latin alphabet. Your titles stay in the page’s own type.',
  },
  type: 'Written in',
  hand: 'Whose hand',
  handSays: 'Back in ten minutes',
  held: 'What holds your pictures',
  /** What a step says it did, for the list of steps and for undo. */
  did: {
    light: 'Changed the light',
    round: 'Turned light and dark around',
    paint: (what: string) => `Painted it like “${what}”`,
    photo: 'Took the colours of a picture',
    colour: 'Changed one colour of the page',
    ground: 'Laid another ground under the page',
    way: 'Changed how titles are made',
    set: 'Changed the letters of titles',
    type: 'Changed the page’s letters',
    hand: 'Changed the handwriting',
    held: 'Changed what holds the pictures',
  },
} as const;
