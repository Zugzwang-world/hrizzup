# Postcard with stamp and postmark
A seaside postcard that flips from its picture side to a handwritten back with stamp, postmark and address lines.

## What it is
A holiday postcard for a travel diary, a "hello from my corner of the web" page or a guestbook-style greeting. The picture is drawn in inline SVG; the back has a message, a stamp, a wavy cancellation postmark and ruled address lines.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-postcard` - root with tokens (`--flipped` modifier set by the script)
- `__card` - the 3D flipper
- `__side--front`: `__art` (SVG), `__greet`, `__caption`
- `__side--back`: `__message`, `__divider`, `__addr` with `__stamp`, `__postmark` and `__line` rows
- `__flip` - the button under the card

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | caption and handwriting stacks |
| `--ik-card`, `--ik-ink` | back paper and ink |
| `--ik-border` | picture border |
| `--ik-greet`, `--ik-greet-shadow` | big greeting letters |
| `--ik-flip-time` | flip duration |

Slots: greeting text, caption, message, address lines, stamp and postmark SVGs.

## Behaviour
The button (or a click on the card) toggles a 3D turn and swaps which side is exposed to assistive tech. Nothing is stored. Reduced motion removes the turning animation.

## Accessibility
Only the visible side is readable by screen readers. The button reports `aria-pressed` and changes its label. Message text is dark blue on cream.

## Remix ideas
- A mountain-lodge card with a pine-green border and a chunky rubber stamp.
- A vaporwave sunset-grid postcard from a fictional city.
- A black-and-white sepia travel card with a typewriter message.
