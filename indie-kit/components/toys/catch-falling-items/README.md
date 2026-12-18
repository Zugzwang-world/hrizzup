# Catch falling items
A pixel-art arcade cabinet where you steer a basket to catch apples and stars and dodge soot bombs.

## What it is
A small canvas game in a wood-grain cabinet. Apples score a point, golden stars five, soot bombs cost a heart. Catching five in a row raises the combo multiplier up to x5; missing an apple breaks the streak. Three hearts, then game over.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-catch-falling-items` - cabinet root with all tokens
- `__marquee`, `__title`, `__hud` - the sign and the score, best, combo and hearts line
- `__screen`, `__canvas`, `__msg` - the playfield and the overlay message
- `__bar`, `__btn`, `__tip` - start/pause, reset and the controls hint

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | cabinet text font |
| `--ik-cabinet`, `--ik-cabinet-light`, `--ik-cabinet-dark` | wood and bevel |
| `--ik-marquee`, `--ik-marquee-bg` | title sign |
| `--ik-sky-top`, `--ik-sky-bottom`, `--ik-ground` | the playfield colours |
| `--ik-ink`, `--ik-button` | text and button colours |

Slots: title, tip line, start message. Sprites are 8x8 text grids in `script.js` (`SPR`) and the palette is `PAL`.

## Behaviour
Moving the pointer over the canvas, or holding the arrow keys or A and D, moves the basket. Space or the Start button pauses. The best score is kept in `localStorage` under `ik:catch-falling-items`. The animation loop runs only while playing and the game pauses when the tab is hidden. With reduced motion, items fall at 60% speed.

## Accessibility
The canvas takes keyboard focus with a visible outline, and messages sit in a polite live region. Buttons are real buttons. Nothing flashes.

## Remix ideas
- Swap apples for raindrops and the basket for a bucket on a stormy night palette.
- Make it a gothic graveyard where you catch candles and dodge bats.
- Turn it into a space scene with a cargo ship catching fuel cells.
