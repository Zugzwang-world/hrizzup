# Muted livestream box
A live-camera box that autoplays muted among the page's other info boxes.

## What it is
Some personal sites keep a live feed running in a box next to the "about me" boxes. This one is a fake pond camera drawn on a canvas (swimming koi, bubbles, light shafts), framed like a stream player: LIVE badge, title, viewer count, camera clock, a "muted" tag, mute and pause buttons, and a small chat that drips in new lines.

## Seen on
- [lilithpup.dev](https://lilithpup.dev/): a muted, autoplaying livestream frame sitting among the page's information boxes. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-muted-livestream-box` - root grid, tokens
- `__info` (`--hello`, `--chat`, `--links`) - the neighbouring info boxes
- `__stream`, `__bar`, `__live`, `__title`, `__viewers` - the player header
- `__screen`, `__canvas`, `__stamp`, `__muted` - the picture and its overlays
- `__controls`, `__sound`, `__pause`, `__hint` - controls

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-box`, `--ik-text` | page and box colours |
| `--ik-accent`, `--ik-border` | accents and frames |
| `--ik-screen` | screen backdrop |
| `--ik-live` | LIVE badge |
| `--ik-pulse` | badge pulse speed |

Slots: text in the info boxes, stream title, chat lines (the `CHAT` array in `script.js`). To use a real stream, replace the `__canvas` element with an `<iframe>` or `<video muted autoplay playsinline>` and keep the surrounding bar and controls.

## Behaviour
The canvas animates while visible. It pauses when the tab is hidden, the box scrolls off screen or you press pause; with reduced motion it draws one still frame. "unmute" starts a soft synthesized water hum (created only after the click); "mute" fades it out. Chat and viewer count update every few seconds. Nothing is stored.

## Accessibility
The canvas has an `aria-label`; buttons use `aria-pressed`; chat is not announced (`aria-live="off"`). Focus outlines are visible and the LIVE pulse is slow.

## Remix ideas
- A nightlight "window cam" of a rainy street, with sound as rain.
- A retro security-monitor frame with four camera quadrants.
- A cat-cam version where the cat is a sprite that naps and stretches.
