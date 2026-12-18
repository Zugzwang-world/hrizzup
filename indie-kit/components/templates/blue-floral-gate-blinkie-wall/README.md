# Blue floral gate with blinkie wall
Soft blue fantasy gate page: floral dividers, labelled notice blocks, a safety-sign day counter, a wall of blinkie buttons and a go-in knight.

## What it is
A cosy single-column entrance for a fantasy-minded personal site: warnings and notes first, then a wall of badges, then the way in.

## Seen on
[braigwen.neocities.org](https://braigwen.neocities.org): borrows the gate structure and soft mood. This is an original rebuild with invented art and text.

## Anatomy
1. `__divider` (top) - floral ribbon (`divider-lace-ribbon`)
2. `__head` - title
3. `__notices` - Content, Access, Nonsense blocks (`notice-warning-boxes`)
4. `__sign` - days-without-accident sign with buttons (`days-without-accident-sign`)
5. `__links` - centred link row
6. `__wall` - 18 blinkies (`button-wall-88x31`)
7. `__gate` - pixel knight and "go in?" link (`splash-enter-page`)
8. `__divider` (bottom)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and notice backgrounds |
| `--ik-text` | text |
| `--ik-accent` | links, title |
| `--ik-border` | borders |
| `--ik-petal` | divider petals |
| `--ik-warn` | sign yellow |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: notice text, blinkie labels, sign wording, start days (`data-ik-days`).

## Behaviour
The sign counts up with "another quiet day" and resets with the other button; the number is saved in localStorage. "go in?" walks the knight and shows a line. Reduced motion stops blinking and walking.

## Accessibility
Real buttons and links, labelled nav, polite live region, visible focus.

## Remix ideas
- Dusk purple version with lantern blinkies.
- Make the sign count days since the last tea spill.
- Replace the knight with a pixel cat in a doorway.
