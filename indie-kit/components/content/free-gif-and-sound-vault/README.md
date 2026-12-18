# Free GIF and sound vault
A shouty "thousands of free downloads" announcement page with filter chips, preview sounds and a take-away bag.

## What it is
The classic freebie-hoard landing block: a neon title, a count of how much is on offer, a grid of drawn animated "gifs" and "sounds", a Hear button that plays a synthesised preview, and a Grab button that puts items in your bag.

## Seen on
Observed on [horrorgifs.neocities.org](https://horrorgifs.neocities.org/), a page announcing thousands of free downloadable gifs and sounds. This component is an original rebuild of the idea, with invented items, art and wording.

## Anatomy
- `.ik-free-gif-and-sound-vault` - root
- `__head`, `__ticker`, `__title`, `__sub` - the shouty announcement
- `__bar`, `__filters`, `__chip` - filter buttons (`data-ik-filter`)
- `__bag`, `__bagcount`, `__empty` - the take-away bag
- `__grid` and `__item` - tiles (`data-ik-kind="gif|sound"`) with `__pic`, `__name`, `__hear` and `__grab`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | panel background |
| `--ik-ink` | text colour |
| `--ik-neon` | title and "in bag" colour |
| `--ik-hot` | title shadow and active chip |
| `--ik-warn` | ticker strip and highlights |
| `--ik-tile` | tile background |
| `--ik-line` | borders and bevels |
| `--ik-font`, `--ik-display` | body and title fonts |

Slots: the title, the headline count, and each tile's picture, name, kind and sound.

## Behaviour
Filter chips hide tiles by kind. Grab toggles an item in the bag and the choice is remembered in `localStorage` under `ik:free-gif-and-sound-vault`. Hear creates WebAudio only after a click and plays a short synthesised effect. In a real vault, point the Grab buttons at real download links and Hear at an `audio` element. With reduced motion, the pulsing title and wiggling pictures stay still.

## Accessibility
Real buttons with `aria-pressed`, a polite bag counter, decorative pictures hidden from screen readers. Sound only plays on request.

## Remix ideas
- A pastel kawaii sticker vault with heart-shaped download buttons.
- A green-on-black hacker "warez cellar" with a progress bar per download.
- A cosy library cart where every freebie is a tiny cassette.
