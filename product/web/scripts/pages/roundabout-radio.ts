import type { PageFile } from './types.ts';

/**
 * `roundabout_radio`: a business's page (docs/design/pages.md, section 5.4, rule 4), "Roundabout Radio Repair", made up. Its root
 * link holds the about card, the contact row, the rooms hub and the divider; its second link, `repairs` ("Repairs", listed), the
 * sidebar boxes and then the blog list. Every address is under `example.com` or `example.org`; the mail is `@example.com`.
 */
export const roundaboutRadio: PageFile = {
  username: 'roundabout_radio',
  kind: 'business',
  displayName: 'Roundabout Radio Repair',
  listed: true,
  links: [
    {
      slug: null,
      title: null,
      listed: true,
      elements: ['about', 'contact', 'rooms', 'divider'],
    },
    {
      slug: 'repairs',
      title: 'Repairs',
      listed: true,
      elements: ['sidebar', 'notes'],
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
          title: '~*~ about the shop ~*~',
          avatar_label: 'Drawing of a small shop with a big green radio in the window',
          caption: 'the shop, drawn by the owner (on a good day)',
          name: 'Roundabout Radio Repair',
          pronouns: 'open tue to sat',
          tagline: 'we fix the radio your gran swore never to part with',
          facts: [
            { label: 'since', value: 'a long while ago' },
            { label: 'where', value: 'next to the only roundabout' },
            { label: 'fixes', value: 'valve sets, transistors, clock radios' },
            { label: 'tea', value: 'always on, sugar extra' },
          ],
          blurb:
            'Bring in a radio that crackles, hums or sulks and we will tell you plainly what it needs. Most mends take a week, and every one comes back with a small note of what was done.',
          interests: ['valves', 'soldering', 'shortwave', 'tea', 'second chances'],
          links: [
            { label: 'book a repair', href: 'https://example.org/roundabout-radio/book' },
            { label: 'price list', href: 'https://example.org/roundabout-radio/prices' },
            { label: 'find us', href: 'https://example.org/roundabout-radio/find-us' },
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
          title: 'find the shop elsewhere',
          links: [
            { label: 'the shop', href: 'https://example.org/roundabout-radio/the-shop' },
            { label: 'sketchbook', href: 'https://example.org/roundabout-radio/sketchbook' },
            { label: 'chirps', href: 'https://example.org/roundabout-radio/chirps' },
            { label: 'snapshots', href: 'https://example.org/roundabout-radio/snapshots' },
            { label: 'reels & clips', href: 'https://example.org/roundabout-radio/reels-clips' },
            {
              label: 'monthly letter',
              href: 'https://example.org/roundabout-radio/monthly-letter',
            },
          ],
          mail_lead: 'send a note:',
          email: 'mailto:hello@example.com',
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
          title: 'Welcome to the Workshop',
          lede: 'six benches, one kettle, no rush. mind the soldering iron.',
          rooms: [
            {
              name: 'Valve Bench',
              icon: '🖍️',
              colour: 'attic',
              links: [
                {
                  icon: '✏️',
                  label: 'Doodles',
                  href: 'https://example.org/roundabout-radio/doodles',
                },
                {
                  icon: '🧵',
                  label: 'Crafts',
                  href: 'https://example.org/roundabout-radio/crafts',
                },
                {
                  icon: '📖',
                  label: 'Tiny comics',
                  href: 'https://example.org/roundabout-radio/tiny-comics',
                },
              ],
            },
            {
              name: 'Transistor Table',
              icon: '❓',
              colour: 'cellar',
              links: [
                {
                  icon: '🧠',
                  label: 'Trivia',
                  href: 'https://example.org/roundabout-radio/trivia',
                },
                {
                  icon: '🔮',
                  label: 'Which are you?',
                  href: 'https://example.org/roundabout-radio/which-are-you',
                },
              ],
            },
            {
              name: 'Clock Radios',
              icon: '☕',
              colour: 'porch',
              links: [
                {
                  icon: '🎬',
                  label: 'Film notes',
                  href: 'https://example.org/roundabout-radio/film-notes',
                },
                {
                  icon: '🍜',
                  label: 'Snack reviews',
                  href: 'https://example.org/roundabout-radio/snack-reviews',
                },
                {
                  icon: '🎮',
                  label: 'Game diary',
                  href: 'https://example.org/roundabout-radio/game-diary',
                },
              ],
            },
            {
              name: 'Antenna Yard',
              icon: '🎧',
              colour: 'closet',
              links: [
                {
                  icon: '📼',
                  label: 'Playlists',
                  href: 'https://example.org/roundabout-radio/playlists',
                },
                {
                  icon: '🎹',
                  label: 'Home recordings',
                  href: 'https://example.org/roundabout-radio/home-recordings',
                },
              ],
            },
            {
              name: 'Spares Barn',
              icon: '🔘',
              colour: 'barn',
              links: [
                {
                  icon: '🟦',
                  label: '88x31s',
                  href: 'https://example.org/roundabout-radio/88x31s',
                },
                {
                  icon: '🤝',
                  label: 'Link to me',
                  href: 'https://example.org/roundabout-radio/link-to-me',
                },
              ],
            },
            {
              name: 'Tea Corner',
              icon: '🏷️',
              colour: 'shed',
              links: [
                {
                  icon: '⭐',
                  label: 'Stamps',
                  href: 'https://example.org/roundabout-radio/stamps',
                },
                {
                  icon: '💌',
                  label: 'Guestbook',
                  href: 'https://example.org/roundabout-radio/guestbook',
                },
              ],
            },
          ],
          door_label: 'Back to the front counter',
          door_href: 'https://example.org/roundabout-radio/welcome-to-the-clutter-house',
        },
      },
    },
    divider: {
      element: 'decorations/divider-lace-ribbon',
      version: 1,
      kind: 'for_visitors',
      settings: { tokens: {}, slots: { variant: 'scallop' } },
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
              title: '~ Repairs ~',
              colour: 'pink',
              links: [
                {
                  label: 'Valve sets',
                  href: 'https://example.org/roundabout-radio/repairs/valve-sets',
                },
                {
                  label: 'Transistor radios',
                  href: 'https://example.org/roundabout-radio/repairs/transistor-radios',
                },
                {
                  label: 'Clock radios',
                  href: 'https://example.org/roundabout-radio/repairs/clock-radios',
                },
                {
                  label: 'Not sure what it is',
                  href: 'https://example.org/roundabout-radio/repairs/not-sure',
                },
              ],
            },
            {
              title: 'Before you visit',
              colour: 'mint',
              links: [
                {
                  label: 'What to bring',
                  href: 'https://example.org/roundabout-radio/repairs/what-to-bring',
                },
                {
                  label: 'How long it takes',
                  href: 'https://example.org/roundabout-radio/repairs/how-long',
                },
                {
                  label: 'What it costs',
                  href: 'https://example.org/roundabout-radio/repairs/costs',
                },
              ],
            },
            {
              title: 'Good neighbours',
              colour: 'sun',
              links: [
                { label: 'The tea shop', href: 'https://example.org/neighbours/tea-shop' },
                { label: 'The record stall', href: 'https://example.org/neighbours/record-stall' },
                { label: 'The bell ringers', href: 'https://example.org/neighbours/bell-ringers' },
                { label: 'The market', href: 'https://example.org/neighbours/market' },
              ],
            },
          ],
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
          window_title: '~/workshop/notes',
          title: 'ls -t notes',
          posts: [
            {
              date: '2026-11-20',
              title: 'The radio that only played the shipping forecast',
              href: 'https://example.org/roundabout-radio/notes/shipping-forecast',
              excerpt: 'A loose wire, a patient afternoon and a very calm voice.',
              tags: ['valves', 'life'],
            },
            {
              date: '2026-11-03',
              title: 'Why we do not sell new capacitors by the metre',
              href: 'https://example.org/roundabout-radio/notes/capacitors',
              excerpt: 'Short answer: because they are not sold by the metre.',
              tags: ['parts'],
            },
            {
              date: '2026-10-14',
              title: 'Tea, solder and a Tuesday',
              href: 'https://example.org/roundabout-radio/notes/tuesday',
              excerpt: 'What a mending day actually looks like from the bench.',
              tags: ['life'],
            },
          ],
        },
      },
    },
  },
};
