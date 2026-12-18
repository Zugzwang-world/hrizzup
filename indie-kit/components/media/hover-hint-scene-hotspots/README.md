# Hover-hint scene with hotspots
An illustrated attic study where hovering, focusing or tapping any object, or any underlined word in the caption, reveals a short story about it.

## What it is
A picture that explains itself. A tip line at the top tells visitors that hovering objects or text reveals more. Eight objects in a drawn scene each pulse with a small marker; pointing at one lights it up and fills the side card, and the matching word in the caption lights up too (and the other way round). Click or tap pins an item so touch users can read it.

## Seen on
- [blamensir.neocities.org](https://blamensir.neocities.org/): a hover tip saying that hovering over objects or text reveals more information. Ours is an original rebuild of the idea, with an invented scene drawn in inline SVG.

## Anatomy
- `.ik-hover-hint-scene-hotspots` - root figure and tokens
- `__tip` - the hint line
- `__scene` - the SVG; each `__spot` group carries `data-ik-id`, `data-ik-title`, `data-ik-text` and a pulsing `__dot`
- `__card` with `__cardtitle` and `__cardtext` - the reveal panel (a polite live region)
- `__caption` with `__word` buttons - text hotspots linked by the same `data-ik-id`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and tip fonts |
| `--ik-paper`, `--ik-ink` | page colours |
| `--ik-wall`, `--ik-wall-stripe`, `--ik-floor`, `--ik-wood` | the room's colours |
| `--ik-accent` | marker dots and card title |
| `--ik-glow` | highlight glow |

Slots: each hotspot's title and text, the tip line, the caption words. Add a hotspot by giving any SVG group or button a `data-ik-id`.

## Behaviour
Hover or keyboard focus previews an item; click, tap, Enter or Space pins it; clicking again or pressing Escape unpins. Leaving returns to the pinned item or the intro. Nothing is stored. Markers pulse gently and steam drifts; both stop with reduced motion.

## Accessibility
Every object is focusable with a label, words are real buttons, and the card is a polite live region, so keyboard and screen-reader users get the same stories. The pulsing is slow and small.

## Remix ideas
- A map of an imaginary island with hotspots for towns and the words in a travel diary.
- A pixel-art bedroom where each poster plays a different tune on hover.
- A cutaway diagram of a computer with each part explained in 90s ad-copy voice.
