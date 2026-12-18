# Pixel club grid
Arcade-style membership grid of generated pixel avatars with a profile card and a join form that adds a new sprite.

## What it is
A club's member wall: each member is an 8x8 sprite drawn from four templates and four palettes. Clicking a member shows a bigger profile card, and the join form adds a new avatar made from the typed handle.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pixel-club-grid` - root and tokens
- `__head`, `__title`, `__count` - heading and member count
- `__members` / `__member` - the grid of avatar buttons (data attributes hold name, rank, since, sprite, hue)
- `__card` with `__big`, `__name`, `__meta` - the profile card
- `__join`, `__input`, `__add`, `__note` - the join form

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-bg`, `--ik-panel` | panel colours |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-cyan`, `--ik-pink`, `--ik-yellow` | neon accents |
| `--ik-line` | outer frame |
| `--ik-tile` | minimum tile size |

Slots: title, members, join copy. Sprite maps and palettes live at the top of `script.js` (add a row of eight characters to make a new sprite).

## Behaviour
The script draws every avatar as inline SVG rects, selects members on click, and builds new ones from a hash of the typed handle. The last 12 added handles are stored under `ik:pixel-club-grid`. Reduced motion removes the pop-in.

## Accessibility
Avatars are buttons labelled with the member's name and rank; the SVGs are hidden from assistive tech. The form uses a real label, and results are announced politely.

## Remix ideas
- Swap the sprites for tiny animals and the palette for pastel candy colours.
- A terminal "who is online" list with ASCII faces.
- A medieval guild roll with heraldic shields instead of sprites.
