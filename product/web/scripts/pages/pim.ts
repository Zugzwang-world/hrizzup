import type { PageFile } from './types.ts';

/**
 * `pim`: a person's page (docs/design/pages.md, section 5.4, rule 3), the kit's own sample person, with every element the library
 * has today on one link, the two with a behaviour (the blog list and the moon) last. Made up: every address is under
 * `example.com`, and the mail is `@example.com`.
 */
export const pim: PageFile = {
  username: 'pim',
  kind: 'person',
  displayName: 'Pim Okonkwo-Reyes',
  listed: true,
  links: [
    {
      slug: null,
      title: null,
      listed: true,
      elements: ['about', 'ribbon', 'headings', 'rooms', 'sidebar', 'contact', 'notes', 'moon'],
    },
  ],
  elements: {
    about: {
      element: 'content/about-me-card',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          title: '~*~ about me ~*~',
          avatar_label: 'Drawing of Pim with a green bob haircut and round glasses',
          caption: 'me, drawn by me (badly)',
          name: 'Pim Okonkwo-Reyes',
          pronouns: 'she/her',
          tagline: 'collector of bottle caps, sleeper of buses',
          facts: [
            { label: 'age', value: '19 and three-quarters' },
            { label: 'from', value: 'a town with one roundabout' },
            { label: 'sign', value: 'virgo (rising: snack)' },
            { label: 'mood', value: 'cosy, slightly caffeinated' },
          ],
          blurb:
            "Hi!! I make tiny comics, trade stickers by post and fix other people's broken radios. This is my corner of the web. Sign the guestbook, steal a button, stay as long as you like.",
          interests: ['zines', 'radios', 'night buses', 'soup', 'pixel art'],
          links: [
            { label: 'guestbook', href: 'https://example.com/pim/guestbook' },
            { label: 'my comics', href: 'https://example.com/pim/comics' },
            { label: 'say hi', href: 'https://example.com/pim/say-hi' },
          ],
        },
      },
    },
    ribbon: {
      element: 'decorations/divider-lace-ribbon',
      version: 1,
      kind: 'for_visitors',
      settings: { tokens: {}, slots: { variant: 'scallop' } },
    },
    headings: {
      element: 'navigation/animated-heading-link-boxes',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          boxes: [
            {
              title: 'pages',
              colour: 'pages',
              links: [
                { label: 'home', href: 'https://example.com/pim/home', icon: 'cherry' },
                { label: 'about me', href: 'https://example.com/pim/about-me', icon: 'cup' },
                { label: 'diary', href: 'https://example.com/pim/diary', icon: 'heart' },
              ],
            },
            {
              title: 'shrines',
              colour: 'shrines',
              links: [
                { label: 'star jar', href: 'https://example.com/pim/star-jar', icon: 'star' },
                { label: 'cloud club', href: 'https://example.com/pim/cloud-club', icon: 'cloud' },
                { label: 'soda pop', href: 'https://example.com/pim/soda-pop', icon: 'bubble' },
              ],
            },
            {
              title: 'elsewhere',
              colour: 'away',
              links: [
                {
                  label: "friends' sites",
                  href: 'https://example.com/pim/friends-sites',
                  icon: 'eye',
                },
                {
                  label: 'my other blog',
                  href: 'https://example.com/pim/my-other-blog',
                  icon: 'sparkle',
                },
                { label: 'webring', href: 'https://example.com/pim/webring', icon: 'cup' },
              ],
            },
          ],
        },
      },
    },
    rooms: {
      element: 'navigation/named-rooms-link-hub',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          title: 'Welcome to the Clutter House',
          lede: 'fourteen doors, six rooms, no wrong turns. mind the cat.',
          rooms: [
            {
              name: 'Scribble Attic',
              icon: '🖍️',
              colour: 'attic',
              links: [
                { icon: '✏️', label: 'Doodles', href: 'https://example.com/pim/doodles' },
                { icon: '🧵', label: 'Crafts', href: 'https://example.com/pim/crafts' },
                { icon: '📖', label: 'Tiny comics', href: 'https://example.com/pim/tiny-comics' },
              ],
            },
            {
              name: 'Quiz Cellar',
              icon: '❓',
              colour: 'cellar',
              links: [
                { icon: '🧠', label: 'Trivia', href: 'https://example.com/pim/trivia' },
                {
                  icon: '🔮',
                  label: 'Which are you?',
                  href: 'https://example.com/pim/which-are-you',
                },
              ],
            },
            {
              name: 'Opinion Porch',
              icon: '☕',
              colour: 'porch',
              links: [
                { icon: '🎬', label: 'Film notes', href: 'https://example.com/pim/film-notes' },
                {
                  icon: '🍜',
                  label: 'Snack reviews',
                  href: 'https://example.com/pim/snack-reviews',
                },
                { icon: '🎮', label: 'Game diary', href: 'https://example.com/pim/game-diary' },
              ],
            },
            {
              name: 'Mixtape Closet',
              icon: '🎧',
              colour: 'closet',
              links: [
                { icon: '📼', label: 'Playlists', href: 'https://example.com/pim/playlists' },
                {
                  icon: '🎹',
                  label: 'Home recordings',
                  href: 'https://example.com/pim/home-recordings',
                },
              ],
            },
            {
              name: 'Button Barn',
              icon: '🔘',
              colour: 'barn',
              links: [
                { icon: '🟦', label: '88x31s', href: 'https://example.com/pim/88x31s' },
                { icon: '🤝', label: 'Link to me', href: 'https://example.com/pim/link-to-me' },
              ],
            },
            {
              name: 'Sticker Shed',
              icon: '🏷️',
              colour: 'shed',
              links: [
                { icon: '⭐', label: 'Stamps', href: 'https://example.com/pim/stamps' },
                { icon: '💌', label: 'Guestbook', href: 'https://example.com/pim/guestbook' },
              ],
            },
          ],
          door_label: 'Back to the front door',
          door_href: 'https://example.com/pim/welcome-to-the-clutter-house',
        },
      },
    },
    sidebar: {
      element: 'navigation/sidebar-link-boxes',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          boxes: [
            {
              title: '~ Around Here ~',
              colour: 'pink',
              links: [
                { label: 'Front porch', href: 'https://example.com/pim/front-porch' },
                { label: 'My room', href: 'https://example.com/pim/my-room' },
                { label: 'Sticker album', href: 'https://example.com/pim/sticker-album' },
                { label: 'Penpal letters', href: 'https://example.com/pim/penpal-letters' },
              ],
            },
            {
              title: 'Snack Break',
              colour: 'mint',
              links: [
                { label: 'Cookie recipes', href: 'https://example.com/pim/cookie-recipes' },
                { label: 'Tea ratings', href: 'https://example.com/pim/tea-ratings' },
                { label: 'Lunchbox doodles', href: 'https://example.com/pim/lunchbox-doodles' },
              ],
            },
            {
              title: 'Cool Friends',
              colour: 'sun',
              links: [
                { label: "Pim's moth page", href: 'https://example.com/pim/pim-s-moth-page' },
                { label: 'The Button Club', href: 'https://example.com/pim/the-button-club' },
                { label: 'Wren & Wrens', href: 'https://example.com/pim/wren-wrens' },
                { label: 'Join the webring!', href: 'https://example.com/pim/join-the-webring' },
              ],
            },
          ],
        },
      },
    },
    contact: {
      element: 'social/contact-bullet-row-envelope',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          title: 'find me elsewhere',
          links: [
            { label: 'the shop', href: 'https://example.com/pim/the-shop' },
            { label: 'sketchbook', href: 'https://example.com/pim/sketchbook' },
            { label: 'chirps', href: 'https://example.com/pim/chirps' },
            { label: 'snapshots', href: 'https://example.com/pim/snapshots' },
            { label: 'reels & clips', href: 'https://example.com/pim/reels-clips' },
            { label: 'monthly letter', href: 'https://example.com/pim/monthly-letter' },
          ],
          mail_lead: 'drop a line:',
          email: 'mailto:pim@example.com',
        },
      },
    },
    notes: {
      element: 'content/blog-post-list',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          window_title: '~/notes/posts',
          title: 'ls -t posts',
          posts: [
            {
              date: '2026-11-02',
              title: 'I deleted my own website and got it back in an hour',
              href: 'https://example.com/pim/notes/i-deleted-my-own-website-and-got-it-back-in-an-hour',
              excerpt: 'A tale of one wrong command, a forgotten backup and a very patient cat.',
              tags: ['code', 'life'],
            },
            {
              date: '2026-10-19',
              title: 'Building a radio out of a biscuit tin',
              href: 'https://example.com/pim/notes/building-a-radio-out-of-a-biscuit-tin',
              excerpt:
                'Three diodes, one coil and a signal that sounds like a distant argument in French.',
              tags: ['diy', 'music'],
            },
            {
              date: '2026-09-30',
              title: 'Why this site has no JavaScript (mostly)',
              href: 'https://example.com/pim/notes/why-this-site-has-no-javascript-mostly',
              excerpt: 'Short answer: it loads before you can blink. Long answer: also this.',
              tags: ['code'],
            },
            {
              date: '2026-09-04',
              title: 'Notes from a very small gig',
              href: 'https://example.com/pim/notes/notes-from-a-very-small-gig',
              excerpt: 'Nine people, one broken amp, and the best encore I have ever heard.',
              tags: ['life', 'music'],
            },
            {
              date: '2026-08-12',
              title: 'The shed project, part 3: the roof I did not plan',
              href: 'https://example.com/pim/notes/the-shed-project-part-3-the-roof-i-did-not-plan',
              excerpt: 'Measure twice, cut once, and apologise to the neighbours always.',
              tags: ['diy', 'life'],
            },
          ],
        },
      },
    },
    moon: {
      element: 'widgets/moon-phase',
      version: 1,
      kind: 'for_visitors',
      settings: {
        tokens: {},
        slots: {
          title: '☾ tonight’s moon ☾',
          hemisphere: 'north',
          jokes: {
            new_moon: 'Good night for hiding.',
            waxing_crescent: 'A fingernail of light.',
            first_quarter: 'Half a moon, all the vibes.',
            waxing_gibbous: 'Getting plump.',
            full_moon: 'Howl-ready.',
            waning_gibbous: 'Past its prime, still shiny.',
            last_quarter: 'Half a moon again.',
            waning_crescent: 'Last sliver. Sleep in.',
          },
        },
      },
    },
  },
};
