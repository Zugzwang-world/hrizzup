# Two-door collection links
Two arched library doors, one for all characters and one for the latest literature, that swing open to peek at what is inside.

## What it is
A pair of big, friendly links that lead to a site's two main collections. Hovering or focusing a door swings it open to show a few faces or book spines.

## Seen on
[numbersstory.com](https://numbersstory.com/): the home page links to its characters and its latest writing as two collections. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-two-door-collection-links` - root card and tokens
- `__head`, `__kicker`, `__title` - heading block
- `__doors` - flex row of doors
- `__door` (`--cast`, `--lit`) - one collection, with `__link`, `__arch`, `__peek`, `__leaf` (the door), `__label`, `__count`, `__note`
- `__sign` - a live hint line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-wood`, `--ik-wood-dark` | frame |
| `--ik-door-a`, `--ik-door-b` | the two door colours |
| `--ik-gold` | knob and underline |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-open-time` | swing duration (0.2s to 1.2s) |

Slots: titles, labels, counts, notes, the peek pictures (inline SVG or book spines) and each link's `href`.

## Behaviour
CSS opens a door on hover and focus. The script makes the first press on a door open it (for touch) and the second follow the link; the demo prevents navigation so you can see it. Nothing is stored. Reduced motion removes the swing.

## Accessibility
Real links with `aria-describedby` notes, visible focus ring on the arch, decorative art hidden from screen readers, no flashing.

## Remix ideas
- A haunted-mansion pair of doors with candle glow for a spooky fanfic archive.
- Three doors in pastel candy colours for a kawaii OC site.
- Sliding shoji panels instead of swinging doors.
