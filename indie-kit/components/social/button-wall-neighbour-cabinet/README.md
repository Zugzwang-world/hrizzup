# Button wall: neighbour cabinet
Thirty 88x31 neighbour buttons on the shelves of a little wooden cabinet, with a brass plaque that names each one.

## What it is
A neat, shelf-by-shelf wall of small buttons for the sites you visit. Buttons are drawn by the script in six patterns and twelve colour pairs, so they look like a real collection. Hover or tab to one and the plaque tells you who it is.

## Seen on
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/): a wall of about thirty small buttons to neighbour sites. Ours is an original rebuild of the idea, with invented sites.

## Anatomy
- `.ik-button-wall-neighbour-cabinet` - root, `data-ik-count` sets how many
- `__head`, `__title`, `__sub`
- `__wall` (the shelves), `__slot`, `__btn` with `--bar`, `--stripes`, `--checker`, `--dots`, `--fade`, `--split`, `--lit`
- `__plaque` and `__wander` in `__foot`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-wood`, `--ik-wood-dark`, `--ik-back`, `--ik-shelf` | the cabinet |
| `--ik-ink` | title colour |
| `--ik-brass`, `--ik-brass-ink` | plaque and focus ring |
| `--ik-row` | height of a shelf |

Slots: title, subtitle, `data-ik-count`, and the word lists and notes in script.js. For real neighbours, replace the generated buttons with `<a>` elements carrying the same classes.

## Behaviour
The script builds the buttons, writes the plaque on hover or focus, and "visit a random neighbour" lights one up and focuses it. Links are `#` and their clicks are ignored in the demo. Nothing is stored.

## Accessibility
Each link has an accessible name; the plaque is `aria-live="polite"`; buttons are keyboard reachable with a visible ring. The hover lift is removed with reduced motion.

## Remix ideas
- A glass jar of buttons that jingle when picked.
- A dark pegboard with hooks and hand-written labels.
- A pastel sticker-album layout with page numbers.
