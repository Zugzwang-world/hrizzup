# Desk toys in CSS
A lava lamp, a candle and a disco ball drawn in pure CSS, each with an on/off button.

## What it is
A small night-time desk scene. The lava lamp's blobs rise and squash, the candle flickers and can be blown out (it leaves a wisp of smoke), and the disco ball turns and throws coloured spots on the wall.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-desk-toys-css` - root, tokens and scene
- `__toy` - one figure each (`__lamp`, `__candle`, `__ball`), with `data-ik-toy` and `data-ik-on`
- lamp: `__lamp-cap`, `__lamp-glass`, `__blob`, `__lamp-base`
- candle: `__flame-wrap`, `__flame`, `__smoke`, `__wick`, `__wax`, `__dish`
- disco ball: `__cord`, `__globe`, `__tiles`, `__sheen`, `__spots`
- `__btn` - the toggle buttons, `__desk` - the wooden desk

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-desk`, `--ik-desk-edge` | room and desk |
| `--ik-goo`, `--ik-liquid` | lava colour and lamp liquid |
| `--ik-flame`, `--ik-wax` | candle |
| `--ik-ink` | text |
| `--ik-spin` | disco ball turn time |

Slots: title and button labels. Remove a `figure` to drop a toy.

## Behaviour
The script flips `data-ik-on` on a toy and updates its button text and `aria-pressed`. CSS then pauses the blobs, hides the flame (and plays one puff of smoke) or parks the ball. Nothing is stored. Reduced motion freezes every animation in a pleasant still pose.

## Accessibility
Real buttons with pressed state and visible focus. The toys are `aria-hidden`. Nothing flashes: the flame only changes shape.

## Remix ideas
- Daytime desk: pastel lamp, a potted cactus instead of a candle, a snow globe for the ball.
- Spooky shelf: green goo lamp, black candle, a glass orb with a floating eye.
- 8-bit toys: the same three as chunky stepped pixel art.
