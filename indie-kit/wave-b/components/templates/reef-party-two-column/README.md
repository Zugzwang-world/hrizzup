# Reef party two-column home page
A sea-slug fan's rock-pool home page: wavy banner with a drawn slug, bubble nav, welcome, guest-list cards, tide log, sidebar extras and footer.

## What it is
A complete starter home page for a small, cheerful fan site about soft and colourful sea creatures. A teal "rock pool" shell with slowly rising bubbles holds a banner (an original inline-SVG sea slug beside a bobbing title), a row of bubble-shaped nav buttons, then two columns: the main column has a welcome, a guest list of invented slug characters and a dated update log; the sidebar has a "currently" box, a wave-hello counter and a strip of 88x31 friend buttons. A footer closes the page. Every name and line of text is invented and meant to be replaced.

## Seen on
- [seaslug.party](https://seaslug.party): the theme only, a party of sea slugs. The page could not be fetched when this was built, so its layout, colours and sections were not seen; the structure here is a common indie-web arrangement, not a copy.

## Anatomy
Sections in page order, each a BEM part of `.ik-reef-party-two-column`, with the kit pattern it corresponds to:

1. `__bubbles`: decorative rising bubbles behind everything (`bubbles-underwater`).
2. `__banner`: `__mascot` (inline SVG slug: `__slug-frill`, `__slug-body`, `__slug-horn`, `__slug-gills`, `__slug-spot`, `__slug-smile`), `__kicker`, `__title` (letters that bob), `__tagline` (`wave-bounce-letters`).
3. `__nav`: list of pill buttons, the current page marked with `aria-current` (`navbar-button-row`).
4. `__grid`: the two columns, `__main` and `__side`; one column below 46rem (`sidebar-right-classic`).
5. `__welcome`: heading, intro and a `__note` tip (`about-me-card`).
6. `__guests`: `__cards` of `__card` items, each with a CSS `__blob` creature; colour modifiers `__card--pink`, `--sun`, `--mint` (`bestiary-entry`).
7. `__updates`: `__log` of `__entry` items with `<time>`, older ones `__entry--older`, and the `__more` toggle (`changelog-update-log`).
8. `__status`: a "currently" definition list (`currently-widget`).
9. `__wave`: `__wave-btn` and `__wave-count` (`kudos-heart-button`).
10. `__buttons`: 88x31 `__badge` links with modifiers `--pool`, `--kelp`, `--crab`, `--tide` (`button-wall-88x31`).
11. `__footer`: small print and links (`footer-link-bar`).

## Customise
| Token | What it sets |
|---|---|
| `--ik-sea` | page shell background |
| `--ik-deep` | panel shadows, footer and counter background |
| `--ik-paper` | panel background and light text |
| `--ik-ink` | outlines and body text |
| `--ik-pink` | nav buttons, welcome stripe and title tint |
| `--ik-violet` | headings, links, slug body and date tags |
| `--ik-sun` | current nav item, wave button, slug frills and focus ring |
| `--ik-mint` | kicker, notes and status stripe |
| `--ik-font-head` | display font for titles, buttons and dates |
| `--ik-font-body` | body text font |
| `--ik-radius` | panel corner rounding |
| `--ik-speed` | letter bob and slug crawl speed |
| `--ik-bubble-speed` | how long a bubble takes to rise |

Content slots: banner kicker, title (keep the `aria-label` in step with the letters) and tagline; nav links; welcome text and tip; guest cards (name, blurb, colour modifier); tide-log entries (mark old ones `__entry--older`); "currently" rows; wave starting number (`data-ik-start` on the root); friend buttons; footer line.

## Behaviour
- The wave button adds one to the count and keeps this visitor's waves in `localStorage` under `ik:reef-party-two-column:waves:<id or index>`; the shown total is `data-ik-start` plus those waves. The flower icon wiggles once per click.
- The tide log hides entries marked `__entry--older` behind a toggle that says how many are folded away.
- Bubbles, title letters, the slug and the guest blobs move with CSS only. With reduced motion all of that stops, bubbles stay put, and the wiggle is skipped.
- No sound.

## Accessibility
Navigation, toggle and wave are real links and buttons with a visible ink-and-sun focus ring that shows on light panels and dark water alike. The title's letters are hidden from screen readers and the heading is read once through `aria-label`. The toggle reports `aria-expanded`; the count sits in a polite live region. Text meets 4.5:1 on its background.

## Remix ideas
- "Make it a midnight bioluminescence party": near-black sea, glowing mint and violet panels, bubbles replaced by drifting glow dots.
- "Turn it into a frog pond": swap the slug for a frog drawing, lily-pad nav buttons and a greens-and-browns palette.
- "Make it a 90s aquarium screensaver page": grey bevelled panels, Courier text, pixel-stepped bubbles and a tiled water background.
