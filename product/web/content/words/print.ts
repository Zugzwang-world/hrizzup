/** Every line around paper: what Hrizzup itself prints (`scan`, `made`, `met`), and the screen where a sheet is chosen. */
export const print = {
  title: 'To print and to share',
  sheet: (name: string) => `“${name}”, as it is printed`,
  example: (name: string) => `Here with “${name}”, an example. Nobody real.`,
  scan: 'Point your phone here',
  made: 'made on Hrizzup',
  code: (name: string) => `Code that opens ${name}`,
  sorts: { flyer: 'Flyer', card: 'Business card', share: 'Share picture' },
  another: 'Another one',
  before: 'The one before',
  long: 'There is too much to say for this one. Another one has more room.',
  spare: 'Save ink',
  spareHelp: 'White paper, dark letters. Good in black and white too.',
  meet: 'Let them leave a line',
  meetHelp: 'The code opens “People I met” instead of your page.',
  get: {
    flyer: 'Get it as a PDF',
    cards: 'Ten on a page, to cut',
    card: 'One, for a print shop',
    share: 'Get the wide one',
    square: 'Get the square one',
  },
} as const;
