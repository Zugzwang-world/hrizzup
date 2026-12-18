# Circuit lines background
A dark circuit board of 45-degree traces and chips with little light pulses running along the copper.

## What it is
A full-bleed canvas layer that draws a printed circuit board: faint grid pads, three chips with pin rows, and traces that bend only at 45 or 90 degrees. Bright pulses run along each trace and flash the ring pad at its end. A small card on top proves that text stays readable.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-circuit-lines` - root, the full-bleed layer; holds the tokens and `data-ik-*` settings
- `__canvas` - the drawing surface (decorative, `aria-hidden`)
- `__card` - the demo content card; replace it with your own page content
- `__kicker`, `__title`, `__text`, `__list`, `__silk` - parts of the demo card

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the card and the chip labels |
| `--ik-bg` | board colour (also used inside the end pads) |
| `--ik-grid` | the faint pad grid |
| `--ik-trace` | copper traces and chip outlines |
| `--ik-chip` | chip body fill |
| `--ik-pulse` | the travelling light |
| `--ik-pad` | end-pad rings and flash |
| `--ik-card-bg`, `--ik-card-text` | card background and text |
| `--ik-card-edge`, `--ik-card-kicker` | card border and small caps line |

Slots: all card text. Settings: `data-ik-cell` (grid size in px, default 28) and `data-ik-seed` (a different number draws a different board).

## Behaviour
On load and on resize the script lays out chips and grows traces on a grid, then paints the still board once to an off-screen canvas. Each frame it redraws that picture and the moving pulses only. The loop stops when the tab is hidden. With reduced motion it draws one still frame with pulses parked mid-trace and never animates. Nothing is stored.

## Accessibility
The canvas is `aria-hidden` and has no interactive content. The card text is high contrast on a solid panel. Reduced motion gives a static board; nothing flashes (a pad glows once per pulse, well under three times a second).

## Remix ideas
- Amber-on-black "old terminal motherboard" with orange pulses.
- Blueprint blue with white traces and pulses that leave a faint afterglow.
- Pink and teal neon traces for a vaporwave profile page.
