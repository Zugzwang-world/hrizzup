# Five-scene heading flank
A welcome heading with five tiny CSS "gifs" around it: fireworks, a candle cake, balloons, a neon sign and a mirror ball.

## What it is
The old habit of lining animated pictures up beside a page heading, rebuilt without any image files. Each picture is a small button-sized tile drawn in CSS and sized in `em` units so the whole set scales with one token. Press a tile and it freezes; press again and it runs.

## Seen on
[anlucas.neocities.org](https://anlucas.neocities.org/) has a row of five small animations (fireworks, a candle cake, neon) on both sides of its welcome heading. This is an original rebuild of the idea, with our own scenes and copy.

## Anatomy
- `.ik-five-scene-heading-flank` - root and tokens
- `__side` (left and right) and `__center` - the three columns; `__heading` and `__sub` are the text
- `__scene` with `--fireworks`, `--cake`, `--balloons`, `--neon`, `--disco` - one tile (a button)
- Parts inside scenes: `__burst`, `__ground`, `__tier`, `__candle`, `__flame`, `__balloon`, `__sign`, `__string`, `__ball`, `__dot`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-frame` | tile inside and bevel |
| `--ik-heading`, `--ik-heading-shadow` | heading colours |
| `--ik-pink`, `--ik-cyan`, `--ik-gold` | colours scenes borrow |
| `--ik-font` | heading font |
| `--ik-tile` | tile size (70px to 180px) |
| `--ik-speed` | base speed of the scenes (1s to 3s) |

Slots: the heading and sub text; remove or reorder tiles freely, each one stands alone.

## Behaviour
The script flips `aria-pressed` on a scene and updates its label; CSS pauses every animation inside it. Nothing is stored. Reduced motion shows every scene as a still frame. The neon sign flickers once every 2.4 seconds.

## Accessibility
Scenes are real buttons with descriptive labels and a visible focus ring. Paused tiles are desaturated so the state is not colour-only. Nothing flashes more than once per cycle.

## Remix ideas
- Swap the party scenes for seasonal ones: snowman, pumpkin, lanterns.
- A single wide strip of scenes under the heading as a footer ticker.
- Make each tile link to a different page, keeping the pause on hover.
