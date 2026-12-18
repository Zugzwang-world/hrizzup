# Sun and moon sprawl home page
A long, warm, maximalist 2000s-style personal homepage with a light/dark switch, a button wall, webrings and three feedable pets.

## What it is
A starter template for the "huge hand-built homepage" genre: one scrolling sheet where a repeated text nav frames stacked, headed boxes. It is full of small working toys (theme switch, mood picker, counters, pets) and ends with a geek-code block and a "built by hand" footer badge.

## Seen on
- [shens.world](https://shens.world): borrows the structure and mood only: a long page with the same nav at top and bottom, a sun/moon symbol in the header, counters, a mood status, click-to-feed pets, a pledge-heavy button wall, webrings with previous/random/next, an RSS link, guestbook link, a geek-code section and a footer badge. All names, words and art here are our own.

## Anatomy
In order, with the kit pattern each section corresponds to:
- `.ik-sun-moon-button-wall-sprawl__header` with `__theme` - `theme-switcher`
- `.ik-sun-moon-button-wall-sprawl__nav` (top) - `navbar-button-row`
- `.ik-sun-moon-button-wall-sprawl__about` - plain intro box
- `.ik-sun-moon-button-wall-sprawl__updates` with `__feed` - `changelog-update-log` and `follow-feed-buttons`
- `.ik-sun-moon-button-wall-sprawl__status` (`__mood`, `__counter`) - `status-mood-widget` and `hit-counter-led`
- `.ik-sun-moon-button-wall-sprawl__pets` - `virtual-pet`
- `.ik-sun-moon-button-wall-sprawl__buttons` (`__wall`, `__badge`) - `button-wall-88x31`
- `.ik-sun-moon-button-wall-sprawl__rings` - `webring-nav-bar`
- `.ik-sun-moon-button-wall-sprawl__guestbook` - `guestbook-classic`
- `.ik-sun-moon-button-wall-sprawl__geekcode` - `new:geekcode-block`
- `.ik-sun-moon-button-wall-sprawl__nav--foot` - `navbar-button-row` (repeated) and the sitemap link in `__footer`
- `.ik-sun-moon-button-wall-sprawl__footer` with `__tiny-badge` - `badge-best-viewed`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-surface-alt` | page, box and stripe colours |
| `--ik-text`, `--ik-link`, `--ik-accent` | text, link and highlight colours |
| `--ik-border` | every frame and bevel |
| `--ik-led`, `--ik-led-bg` | counters and the code block |
| `--ik-heading-font`, `--ik-body-font`, `--ik-mono-font` | the three font stacks |

The dark theme is the same tokens redefined under `[data-ik-theme="dark"]`. Slots: site title and tagline, the nav links, about text, update entries, mood options, pet names (`data-ik-pet`), badge labels, ring names, geek code, footer text.

## Behaviour
The script remembers the theme, mood, both visitor counts and each pet's fullness in `localStorage` under keys starting `ik:sun-moon-button-wall-sprawl`. Feeding adds fullness; pets get slowly hungrier every six seconds while the tab is visible (not at all under reduced motion). The sun slowly turns and the pets bob; reduced motion stops both.

## Accessibility
The theme switch is a real button with `aria-pressed`; the mood and pet lines are polite live regions; all links and controls are keyboard operable with a visible focus ring. Colours keep 4.5:1 contrast in both themes.

## Remix ideas
- A rainy-window dark theme in blues and greys, with the sun swapped for a lamp.
- Replace the pocketchis with plants that need watering, and the button wall with seed packets.
- Strip it to a quiet, single-colour "personal notes" version and keep only the nav, updates and guestbook.
