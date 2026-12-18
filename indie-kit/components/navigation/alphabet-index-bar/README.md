# A to Z jump bar
A glowing green-screen directory with an A to Z bar that jumps to each letter, dims empty letters and follows your scrolling.

## What it is
Long directories of links need a way in. This one shows a bar of 26 letters above a scrolling list grouped by letter. Letters with entries are links, letters without are dashed and dim, and the bar highlights the letter you are reading.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bogleech.com](https://bogleech.com/mortasheen.htm) - Row of 13 anchor links jumping to category sections.

## Anatomy
- `.ik-alphabet-index-bar` - root, drawn as a phosphor screen
- `__head`, `__title`, `__sub`, `__cursor` - heading text and a blinking block
- `__bar` - empty `nav`; the script fills it with `__letter` links (and `__letter--empty` boxes)
- `__scroll` - the scrolling list
- `__group` - one letter's section; needs `id` and `data-ik-letter`

## Customise
| Token | Controls |
|---|---|
| `--ik-screen` | screen colour |
| `--ik-glow`, `--ik-dim` | green text and borders |
| `--ik-hot` | big letters and the current letter |
| `--ik-border` | screen border |
| `--ik-font` | font |

Slots: the groups. You only write letters that have entries; the others appear dimmed automatically.

## Behaviour
The script builds the bar, scrolls the list to a letter on click (smoothly unless reduced motion is on), marks the letter at the top of the list as current while scrolling, and lets typing A to Z jump to that letter, or to the next letter that has entries. Nothing is stored. Without JavaScript the list still reads fine; add a plain letter row if you need links there.

## Accessibility
Letter links are keyboard reachable; empty letters are `aria-disabled` text. The current letter is exposed through `aria-current`. The list is focusable so arrows and PageUp/PageDown scroll it. The cursor blink is slower than once a second and stops with reduced motion.

## Remix ideas
- A library card-catalogue look with brass tabs down the right edge.
- A pastel kawaii address book with sticker letters.
- A vertical thumb-index bar hugging the right edge, like the notches of a paper dictionary.
