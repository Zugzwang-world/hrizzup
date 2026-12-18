# Toy block welcome
A lowercase welcome line spelled out on pastel toy blocks that bob gently, framed by little unicode flowers and stars.

## What it is
A cosy greeting heading that treats the page like a playroom: each letter sits on its own soft-coloured alphabet block, the blocks lean a little and bob in a slow wave, and a small sparkly line underneath invites the visitor to settle in.

## Seen on
- strawbunimilk.neocities.org - the top of the home page opens with a casual, lowercase welcome line inviting visitors in as if the site were a playroom. Our version is original code, art and text.

## Anatomy
- `.ik-toy-block-welcome` - root, holds the tokens
- `__title` - the heading; its `aria-label` is the readable greeting
- `__deco` - unicode flowers and stars on each side (hidden from screen readers)
- `__word` - keeps one word's blocks together when the line wraps
- `__block` - one letter on a block; `--i` sets its tilt and its place in the wave
- `__sub` - the small line under the blocks

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the letters and the sub-line |
| `--ik-block-a`, `--ik-block-b`, `--ik-block-c`, `--ik-block-d` | the four block colours, used in turn |
| `--ik-block-edge` | block outline and shadow |
| `--ik-letter-color` | letter colour |
| `--ik-deco-color` | flowers and stars |
| `--ik-sub-color` | sub-line colour |
| `--ik-block-size` | block size |
| `--ik-bob-time` | how long one bob takes |

Slots: the greeting (one `__block` per letter, grouped into `__word`s, and the same text in the title's `aria-label`), the decorations and the sub-line.

## Behaviour
CSS only. Blocks bob in a wave; with reduced motion they stay still. Words wrap as whole words on narrow screens.

## Accessibility
Screen readers hear the greeting once from the heading's `aria-label`; the separate blocks and decorations are hidden from them. Letter colour on every block colour passes 4.5 to 1.

## Remix ideas
- Spell your own name or site title on the blocks, and give each word its own colour set.
- Swap the bob for a one-time tumble-in when the page loads.
- Use darker block colours and a cream letter colour for a night-time playroom.
