# Memory match
A grid of face-down sticker cards; flip two at a time and find every matching pair.

## What it is
Eight pairs of coloured glyph stickers on a pinned paper card. Cards flip in 3D, matched pairs stay up and turn mint green, and the fewest moves is saved as your best.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-memory-match` - root, `data-ik-pairs` (2 to 10 pairs)
- `__bar` with `__title`, `__stats` (`__moves`, `__found`, `__total`, `__best`) and `__reset`
- `__grid` of `__card` buttons built by the script, each with `__inner`, `__back`, `__front`
- `__note` - live status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-paper`, `--ik-ink` | card colour and outlines |
| `--ik-back-a`, `--ik-back-b` | polka-dot card back |
| `--ik-face` | card front |
| `--ik-match` | matched card colour |
| `--ik-accent` | title and button |
| `--ik-flip` | flip time |
| `--ik-gap` | space between cards |

Slots: title, the `FACES` list in `script.js` (glyph, colour, spoken name), pair count.

## Behaviour
Click a card to flip it; a second flip checks the pair, and a mismatch flips back after a short pause. Best move count is saved as `ik:memory-match`. "Shuffle" starts over. With reduced motion cards swap instantly instead of turning.

## Accessibility
Cards are real buttons with labels that say "Face-down card" until flipped, then the sticker name. The status line is a live region. Focus rings are visible.

## Remix ideas
- Spooky cards with bats, skulls and candles on a black-and-orange table.
- A 6x6 hard mode with tiny pixel-art fruit faces.
- A paired-photo version of your own cats, with pawprint backs.
