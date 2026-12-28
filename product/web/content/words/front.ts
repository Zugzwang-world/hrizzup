/** Every line on the front, so a remark about a sentence is one change. */
export const front = {
  name: 'Hrizzup',
  about:
    'Make a website that could only be yours: for yourself, for a business, for somebody you like.',
  title: 'A website that could only be yours.',
  make: 'Make your page',
  makeFor: 'Make one for somebody',
  have: 'I have a page',
  market: 'Marketplace',
  example: 'Example',
  nobody: 'An example. Nobody real.',
  look: 'Take this look',
  open: (name: string) => `Open the page of ${name}`,
  turning: 'Pages to look at',
  journey: {
    title: 'The journey',
    says: 'Every stop on the way, from day one.',
    all: 'The whole journey',
    met: 'with',
  },
  here: {
    title: 'Made with Hrizzup',
    says: 'Every page here is a whole website. Go in.',
    find: 'Find a name, a trade or a town',
    none: 'Nobody like that here yet.',
    first: 'Make the first one',
  },
  links: {
    title: 'One page, many links',
    says: 'Each link shows what you want those people to see. The rest isn’t there at all.',
    all: 'For everybody',
    here: (name: string) => `${name}’s page, through one of its links:`,
  },
  others: {
    title: 'Made for somebody else',
    says: 'A page can be a present. It stays closed until they open it.',
    to: (name: string) => `For ${name}`,
    from: (name: string) => `from ${name}`,
    open: 'Open it',
    go: 'See the whole page',
  },
  legal: 'Legal',
  last: {
    title: 'What would yours look like?',
    says: 'Start with your name. You can change everything later, and nobody sees it before you say so.',
  },
} as const;
