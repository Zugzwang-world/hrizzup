# Ransom note letters
Headings built from mismatched cut-out letters, each a different paper, font and tilt.

## What it is
A comedy ransom note: any text marked `data-ik-cut` is split into letter tiles in eight clashing styles, with random tilt and size. A button cuts a fresh set.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-ransom-note-letters` - root and tokens; `data-ik-seed` picks the starting shuffle
- `__head`, `__sub`, `__sign` - any element with `data-ik-cut="text"`
- generated `__word` and `__letter` (with `--a` to `--h` style modifiers)
- `__body` - the plain readable message; `__btn` - re-cut button

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | note paper and body text |
| `--ik-size` | base letter size |
| `--ik-tile-a-bg` ... `--ik-tile-h-fg` | background and text colour of the eight tile styles |
| `--ik-font` | body font |

Slots: the `data-ik-cut` strings, the body paragraphs, the seed.

## Behaviour
The script writes each word and letter, picking a style, rotation, lift and scale from a seeded generator, and never repeats a style twice in a row. The button bumps the seed. Nothing is stored. Reduced motion removes the little settle transition.

## Accessibility
Each cut heading carries the real words in `aria-label` and the tiles are `aria-hidden`. Body copy stays plain text. The button is a real button with a visible focus ring.

## Remix ideas
- Pastel magazine-clipping tiles for a "birthday invitation" heading.
- Monochrome typewriter-key tiles for a noir detective page.
- Sticker-alphabet tiles with glossy highlights for a kawaii title.
