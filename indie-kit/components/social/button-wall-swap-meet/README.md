# Button wall (swap meet)
A felt board of thirty 88x31 neighbour buttons, some animated, plus the owner's own buttons, a grab-my-button code box and a freeze switch.

## What it is
The indie-web button wall: every site you have traded buttons with, pinned in one grid, a few blinking or scrolling, with your own buttons and the code to copy one. All art is drawn in CSS from a colour, a texture and a motion, so there are no image files.

## Seen on
[xiokka.neocities.org](https://xiokka.neocities.org/) shows large grids of small buttons from other sites, some animated, beside the author's own. Ours is an original rebuild of the idea, with invented sites and our own art.

## Anatomy
- `.ik-button-wall-swap-meet` - root and tokens
- `__head`, `__title`, `__sub` - page banner
- `__board`, `__wall` - the felt board and its list of neighbours; `__count` fills in the totals
- `__btn` - one button (a link). `data-c` picks one of 8 colour sets, `data-p` a texture (stripes, dots, checker, grid, wave, stars, plain), `data-a` a motion (scroll, blink, marquee, shine, spin), `data-site` the name shown on hover. `__btn--sq` makes the 100px square kind
- `__status` - live line naming the hovered button
- `__side`, `__mine`, `__squares` - the owner's own buttons
- `__code`, `__tools`, `__tool` - the copyable button code, Copy and Freeze

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-pixel-font` | page and button fonts |
| `--ik-felt`, `--ik-felt-dot` | board colour and dot texture |
| `--ik-paper`, `--ik-ink`, `--ik-accent` | panel, outlines and header band |
| `--ik-pin` | focus ring |
| `--ik-scale` | size multiplier (1 is the true 88x31) |
| `--ik-speed` | how fast scrolling textures move |

Slots: the list items in `__wall`, your own buttons, and the text in the code box.

## Behaviour
Hovering or focusing a button writes its `data-site` into the status line. Freeze pauses every animation and is remembered in `localStorage` under `ik:button-wall-swap-meet`; with reduced motion it starts frozen and the animations are off in CSS. Copy puts the code on the clipboard, or selects it if the clipboard is blocked. Demo links are `href="#"`.

## Accessibility
Real links, visible focus ring, a polite live status line, a pressed-state toggle for motion. Button text is high contrast on every colour set. Nothing flashes faster than once a second.

## Remix ideas
- A pastel kawaii wall with rounded stickers and a heart cursor.
- Swap the colours for a monochrome green terminal wall with scanline shine.
- Group the buttons into shelves by topic with a small label above each.
