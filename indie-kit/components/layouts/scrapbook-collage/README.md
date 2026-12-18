# Scrapbook collage
Overlapping rotated cards, taped photos, a ticket stub and a pressed flower on a cork board.

## What it is
A page laid out like a real scrapbook: every piece of content is a paper card tilted by its own angle, overlapping its neighbours with washi tape and pins. Three columns on wide screens, two under 680px, one under 440px (where tilt halves and overlaps vanish, so nothing is clipped).

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scrapbook-collage` - root and tokens
- `__board` - the grid
- `__card` with modifiers `--title`, `--photo`, `--note`, `--ticket`, `--photo2`, `--flower`; each sets its tilt through `style="--ik-r:3deg"`
- `__tape`, `__pin` - decorations (the pin is a button)
- `__pic`, `__caption`, `__heading`, `__lines`, `__ticket-*` - contents

## Customise
| Token | Controls |
|---|---|
| `--ik-hand`, `--ik-serif` | the two font stacks |
| `--ik-ink` | text colour |
| `--ik-paper`, `--ik-card-b`, `--ik-card-c` | card colours |
| `--ik-tape`, `--ik-pin` | tape and pin colours |
| `--ik-lift` | card shadow |
| `--ik-r` (per card) | tilt angle |

Slots: all card text, the SVG pictures, how many cards.

## Behaviour
Clicking a pin raises its card above the others (the script raises `z-index`). Hover or keyboard focus straightens a card with a short transition; reduced motion removes the transition and the straightening. Nothing is stored.

## Accessibility
Pins are real buttons with labels and a visible focus ring; pictures use `role="img"` with `aria-label`; text sits on light paper at high contrast.

## Remix ideas
- Dark "evidence board" with red string between cards.
- Pastel kawaii version with sticker sheets and glitter tape.
- Make cards draggable so visitors rearrange the pile.
