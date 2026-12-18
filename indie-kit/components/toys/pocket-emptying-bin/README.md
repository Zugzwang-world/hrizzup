# Pocket emptying bin
A tiny toy where you tip out your pockets item by item and throw each one into a street bin that fills up.

## What it is
A night-street scene with a list of pocket junk (receipts, buttons, a mystery key) and a metal bin. Click an item and it flies into the bin, the lid flaps, the rubbish level rises and a quip appears. Add your own items, throw everything out at once, refill your pockets, or call the bin truck.

## Seen on
Observed on [howsoonisnow.org](https://howsoonisnow.org/), which has an "Empty Your Pockets / Throw Out The Trash" widget. This component is an original rebuild of the idea, with its own art, items and jokes.

## Anatomy
- `.ik-pocket-emptying-bin` - root, `data-ik-capacity` sets how many items fill the bin
- `__title` - the heading
- `__pockets`, `__items`, `__item` - the list of throwable items (buttons built by the script)
- `__add`, `__input` - add your own item
- `__all`, `__refill`, `__empty` - bulk buttons
- `__bin`, `__lid`, `__can`, `__fill` - the bin drawn in CSS
- `__count` - polite status message
- `__flyer` - temporary element that flies into the bin

## Customise
| Token | Controls |
|---|---|
| `--ik-wall` | panel background, under a CSS brick pattern and a lamp's pool of light |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-metal`, `--ik-metal-dark` | bin metal |
| `--ik-lamp` | title glow and focus ring |
| `--ik-accent` | the "throw it all" button |
| `--ik-chip`, `--ik-chip-ink` | item chips |
| `--ik-font`, `--ik-display` | fonts |

Slots: the `START` item list and `QUIPS` at the top of `script.js`, the capacity attribute.

## Behaviour
Items are plain buttons. Throwing one animates a copy along an arc into the bin (Web Animations), then wobbles the lid. State is not stored; reload and your pockets are full again. With reduced motion the flight and wobble are skipped but the count and fill level still update.

## Accessibility
Every item is a button labelled "Throw out: ...", messages go to a polite live region, the bin picture is decorative, and the add form uses a real label.

## Remix ideas
- A pixel-art recycling bank with sorting bins for paper, glass and "other".
- A wizard's satchel where unwanted items turn into sparkles.
- A kawaii vending-machine version: empty your pockets, get a sticker.
