# Pink frog window garden
A pink, crowded single-column garden whose sections are tiny windows with working x buttons, frog dividers, a save-point snack table and classic widgets.

## What it is
A starter template for the "maximal hobby garden": a warning banner up top, a rounded nav, rows of frogs between sections, and a stack of framed windows (welcome, blinkies, save point, adopts, poll, webrings, on this day, chat box, updates). Every window folds away with its x.

## Seen on
- [thegardenofmadeline.neocities.org](https://thegardenofmadeline.neocities.org): borrows the structure and mood only: a pink hobby site with window-style headings ending in an x, a "mobile users beware" warning and a rabbit-hole warning, a seven-link nav, blinkies, five webrings, a game-style save-point snack section, adoptables, a poll, an on-this-day link, a chat box, a counter and dated updates. All names, words and art here are our own.

## Anatomy
- `.ik-pink-frog-window-heading-garden__banner` - title banner
- `.ik-pink-frog-window-heading-garden__warn--phone` and `.ik-pink-frog-window-heading-garden__warn--hole` - `notice-warning-boxes`
- `.ik-pink-frog-window-heading-garden__nav` - `navbar-button-row`
- `.ik-pink-frog-window-heading-garden__frogs` - frog divider rows
- `.ik-pink-frog-window-heading-garden__win` with `__bar` and `__close` - `dialog-error-popup` (window-style headings; used on every section)
- `.ik-pink-frog-window-heading-garden__welcome` - plain intro
- `.ik-pink-frog-window-heading-garden__blinkies` - `blinkies-150x20-set`
- `.ik-pink-frog-window-heading-garden__save` - `new:save-point-snacks`
- `.ik-pink-frog-window-heading-garden__adopts` - `adoptables-grid`
- `.ik-pink-frog-window-heading-garden__poll` - `poll-vote-widget`
- `.ik-pink-frog-window-heading-garden__rings` - `webring-badge-widget`
- `.ik-pink-frog-window-heading-garden__today` - `on-this-day`
- `.ik-pink-frog-window-heading-garden__chat` - `chatbox-shoutbox`
- `.ik-pink-frog-window-heading-garden__updates` - `changelog-update-log`
- `.ik-pink-frog-window-heading-garden__footer` with `__counter` - `hit-counter-led`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and window colours |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-accent`, `--ik-accent-soft` | title bars, buttons, shadows |
| `--ik-border` | window frames |
| `--ik-frog` | frog and adoptable green (also edit the symbol in the markup) |
| `--ik-warn` | warning box colour |
| `--ik-heading-font`, `--ik-body-font` | font stacks |

Slots: title and tagline, nav links, window titles and contents, snack names and HP amounts (`data-ik-heal`), adopt names (`data-ik-adopt`), poll options, ring names, chat lines, update entries.

## Behaviour
The x on each window folds its body away (and becomes a +). Snacks heal the HP bar and print a save message; an opt-in checkbox plays a short WebAudio chime. Adopting, poll votes, chat messages, HP and the visitor count are remembered in `localStorage` under keys starting `ik:pink-frog-window-heading-garden`. Reduced motion removes the bar transitions; nothing else moves.

## Accessibility
Each x is a real button with `aria-expanded` and a label; the save message, chat list and poll results are polite live regions; sound is off until ticked. Dark text on pale pink and white on deep pink keep 4.5:1 contrast.

## Remix ideas
- Back to the original green: set the accents to mossy greens and swap the frog for a toad.
- Make the windows look like a night-sky desktop with starry title bars.
- Swap the save point for a "bakery counter" with pastries that fill an order slip.
