# Music box crank
A music box whose tune plays only as fast as you turn the crank.

## What it is
A brass barrel studded with pins slides past a comb of ten steel teeth. Every time a pin passes the comb, that tooth rings with a small bell-like tone. Turn the wheel by dragging around it (or press the arrow keys) and the lullaby moves at your speed; turn it backwards and the barrel goes silent, like the real thing. A "wind it up" button turns it for you.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-music-box-crank` - root
- `__top` (`__title`, `__sub`)
- `__mech` - `__window` with `__canvas` (barrel and comb) and `__crankwrap` with `__wheel` (`__arm`, `__handle`, `__hub`) and `__hint`
- `__bar` - `__auto`, `__rewind`, `__vol` (`__slider`), `__readout`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-wood`, `--ik-wood-light`, `--ik-wood-dark` | case |
| `--ik-brass`, `--ik-brass-dark` | barrel and trim |
| `--ik-steel` | comb teeth |
| `--ik-pin` | pins |
| `--ik-paper`, `--ik-ink` | label strip |

Slots: title text, the `TUNE` table (32 steps, each a list of tooth numbers) and the `SEMI` note list in `script.js`. Edit `TUNE` to compose your own box.

## Behaviour
One full turn of the wheel moves the barrel eight steps. The script plays the pins that cross the comb since the last movement, so even fast turns never skip a note. The tune loops after 32 steps. The canvas redraws only while the barrel moves or a tooth is still trembling; auto-wind stops when the tab is hidden. Nothing is stored. With reduced motion the redraw happens only in step with your input.

## Accessibility
The wheel is a focusable slider; arrow keys or space advance it. Buttons are real buttons with clear names. The canvas is labelled; the bar readout is not live to avoid chatter.

## Remix ideas
- A snow-globe music box with a ballerina who spins with the crank.
- A spooky carousel box with a cracked porcelain doll and a slightly flat tune.
- A tiny pocket crank for a page footer that plays one short jingle per turn.
