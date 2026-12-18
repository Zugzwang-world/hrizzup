# Avatar reroll card
A profile card whose avatar illustration swaps for a new drawn face each time you press Refresh, with a "More avatars" shelf to pick from.

## What it is
A cheerful profile card. The avatar is a little face drawn from random parts (hair, eyes, mouth, accessories, colours) as inline SVG, so there are thousands of faces and no image files. Refresh pops in a new one; "More avatars" opens a shelf of twelve to choose from or reshuffle. Each face has a number, so a number always draws the same face.

## Seen on
[frills.dev](https://frills.dev/): a refresh-avatar button that swaps the illustration, with a More avatars link. Ours is an original rebuild of the idea with our own drawn faces.

## Anatomy
- `.ik-avatar-reroll-card` - root; `data-ik-count` is the shelf size
- `__frame`, `__avatar` - the round frame and the drawn SVG (built by the script)
- `__info` - `__tag`, `__name`, `__seed`, `__bio`
- `__actions` - `__refresh` button and the `__more` link
- `__drawer` - the shelf: `__drawer-title`, `__shuffle`, `__grid` of buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | card font |
| `--ik-card`, `--ik-ink` | card and text colours |
| `--ik-accent`, `--ik-accent-text` | refresh button and shadow |
| `--ik-frame` | colour of the avatar ring |
| `--ik-link` | link and focus colour |
| `--ik-pop-time` | length of the pop animation |

Slots: name, bio, and the palettes and part lists at the top of `script.js` (`BGS`, `SKINS`, `HAIRS`, hair, eye, mouth and accessory branches in `draw`). Swap `draw` for your own set of illustrations.

## Behaviour
Refresh picks a random avatar number and redraws with a small pop. "More avatars" toggles the shelf; clicking a face uses it; "shuffle the whole shelf" makes twelve new ones. The current number is saved in `localStorage` under `ik:avatar-reroll-card`. Reduced motion removes the pop.

## Accessibility
The avatar is an `img` role with a label; the refresh button and the shelf faces are real buttons (each labelled with its number, with `aria-pressed` on the chosen one); the link has `aria-expanded`.

## Remix ideas
- A pixel-art version drawing 16x16 sprites with box-shadow squares.
- Animals instead of people: a cat, a frog and a bird with swappable hats.
- Add a "name generator" button that rerolls the name and bio along with the face.
