# Tarot daily draw
A flip-over card of the day from twelve invented tarot-style cards with original SVG art, picked by date, with upright and reversed readings.

## What it is
One face-down card. Press it and it turns over to today's card: the same card all day, picked by hashing the date, sometimes reversed. The deck is made-up (The Moth, The Teapot, The Lighthouse...), not a real tarot set.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tarot-daily-draw` - root cloth and tokens
- `__side` - the text column (beside the card from 640px wide, below it on phones)
- `__title`, `__date`, `__intro` - heading, today's date and the deck-maker's note
- `__card` - the button; `__inner` holds `__back` (with `__sigil`) and `__face`
- `__num`, `__art`, `__name` - face parts; art is SVG filled by the script
- `__reading`, `__orient`, `__meaning` - the reading, in a polite live region
- `__bonus` - extra random card
- `--shown`, `--reversed` - state classes

## Customise
| Token | Controls |
|---|---|
| `--ik-cloth`, `--ik-text` | panel and text |
| `--ik-gold` | gilt lines and headings |
| `--ik-card`, `--ik-card-ink` | card face |
| `--ik-back`, `--ik-back-line` | card back |
| `--ik-font` | font |
| `--ik-flip-time`, `--ik-card-w` | flip speed, card size |

Slots: title; the `CARDS` array (name, hue, meanings, SVG shapes using classes `a`, `b`, `c`, `s`).

## Behaviour
The date is hashed to choose a card and orientation. Pressing flips it with a 3D transform; pressing again turns it back. A bonus button draws a random extra card. `localStorage` key `ik:tarot-daily-draw:seen` remembers the day you turned it so a reload shows it face-up. Reduced motion removes the flip tween.

## Accessibility
Card and bonus are native buttons with descriptive labels; text is in a polite live region; the SVG art is decorative.

## Remix ideas
- Hand-inked black-and-white woodcut cards on kraft paper.
- Kawaii pastel cards with smiling objects and sparkle borders.
- Pixel-art deck with eight-colour palettes and a CRT border.
