# Zodiac wheel
A twelve-segment star-sign wheel drawn in SVG: choose a sign to read its dates, element and a silly reading, or jump to today's sign.

## What it is
A gold-rimmed wheel in four element colours (fire, earth, air, water) beside a parchment reading card. A tiny gold dot marks today's sign on the rim, and a dotted outer ring turns slowly.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-zodiac-wheel` - root and token holder
- `__head`, `__title`, `__sub` - heading
- `__svg` - the wheel; the script builds a `__seg` group per sign (`--fire`, `--earth`, `--air`, `--water`) with `__sym` (glyph) and `__lbl` (name), plus `__ring`, `__hub`, `__hubtext` and `__mark` (today's dot)
- `__card` - reading card with `__glyph`, `__name`, `__dates`, `__element`, `__reading`
- `__today` - "find my sign for today" button

## Customise
| Token | Controls |
|---|---|
| `--ik-sky` | wheel and panel background |
| `--ik-gold` | rims, title and lines |
| `--ik-ink` | light text |
| `--ik-fire`, `--ik-earth`, `--ik-air`, `--ik-water` | element colours |
| `--ik-card`, `--ik-card-ink` | reading card paper and text |
| `--ik-font` | font |
| `--ik-spin-time` | segment pop time |

Slots: the signs' readings and dates in the `SIGNS` list at the top of `script.js`.

## Behaviour
Click or press Enter on a segment, or use arrow keys, Home and End to walk around the wheel. The selected segment pops outward and the card updates. The last choice is saved in `localStorage` (`ik:zodiac-wheel`); on a first visit today's sign is chosen. Dates follow the common tropical calendar. Reduced motion stops the turning ring and the pop.

## Accessibility
Each segment is a button with a full label ("Leo, 23 Jul - 22 Aug") and `aria-pressed`, with one tab stop and arrow-key movement. The reading card is a polite live region. Signs are told apart by glyph and written name as well as colour. Readings are plainly fun, not advice.

## Remix ideas
- A pixel-art arcade horoscope with a coin slot button.
- A pastel sticker sheet with each sign as a little animal.
- Add a birthday date picker that selects the sign for the visitor.
