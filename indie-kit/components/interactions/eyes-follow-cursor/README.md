# Eyes follow cursor
Pairs of glowing eyes in a dark closet that all turn to watch the pointer and blink now and then.

## What it is
A set of cartoon eyes whose pupils always point at the pointer, wherever it is on the page. The demo is a closet full of politely watching creatures; the same trick works for a mascot, a footer ghost or a face in a logo.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-eyes-follow-cursor` - root (the closet), tokens
- `__rail` - the clothes rail; `__sign` - the door sign; `__note` - caption; `__boo` - the button
- `__pair` - a pair of eyes (colour modifiers `--amber`, `--lime`, `--rose`, `--ice`; size `--tiny`; one is a `--solo`)
- `__eye` > `__pupil` - the eyeball and the moving pupil

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | caption font |
| `--ik-dark`, `--ik-dark-lift` | closet darkness |
| `--ik-wood`, `--ik-wood-light` | door frame |
| `--ik-eye-white`, `--ik-pupil` | eyeball and pupil |
| `--ik-eyelid` | colour the lid closes to (match the background) |
| `--ik-text` | caption colour |

Per pair: `--ik-eye` (size) and `--ik-iris` (glow colour). Slots: caption and sign text; add pairs by copying a `__pair` block.

## Behaviour
A single rAF-batched update reads every eye's centre, works out the direction to the latest pointer position and moves the pupil that way, limited to the eyeball. Blinks happen on a random timer every few seconds per pair. The Boo button widens the eyes and shrinks the pupils for a moment. Nothing is stored. Reduced motion stops blinking and removes the transitions; pupils still follow.

## Accessibility
Eyes are decoration (`aria-hidden`). Keyboard users are covered: when focus moves, the eyes look at the focused element. The only control is a real button. Blinks are short and far below three per second overall for any one pair.

## Remix ideas
- A single big cartoon face in a header that follows the mouse.
- Cat eyes with slit pupils peering from a bush at night.
- Row of googly eyes glued onto a stock photo of a fruit bowl.
