# Ring trio: previous, random, next
Three webring widgets, each a different skin of the same control.

## What it is
A shelf of webring widgets as personal sites collect them: a green terminal ring, a purple pixel-gem ring and a paper-and-pencil ring for sites made entirely by humans (the no-AI ring). Each has prev, random and next controls and shows where in its ring you are.

## Seen on
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/) - several webring widgets with previous, random and next controls and ring badges, including a ring for sites without AI. Ours is an original rebuild of the idea; the ring names and sites are invented.

## Anatomy
- `.ik-ring-trio-random-next` - one ring (`data-ik-sites`); modifiers `--terminal`, `--gem`, `--human`
- `__badge` - the ring's badge art
- `__name`, `__tag` - ring name and optional tagline
- `__now`, `__site`, `__count` - current member and position
- `__controls`, `__btn` - the three buttons (`data-act` is prev, random or next)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-ink`, `--ik-border` | widget face, text, frame |
| `--ik-accent` | name and link |
| `--ik-btn-bg`, `--ik-btn-ink`, `--ik-light`, `--ik-dark` | buttons |

Slots: `data-ik-sites` is a list separated by `|`; the badge markup; the tagline.

## Behaviour
Prev and next move round the list and wrap; random picks any other member. In a live ring the buttons would be links to the ring host's prev, random and next addresses. Nothing is stored. Reduced motion removes the fade on the name.

## Accessibility
Each widget is a `nav` with its own label, the position is a polite live region, and buttons have visible text and focus rings. Badges are decorative.

## Remix ideas
- A single compact horizontal bar with all three buttons as icons.
- Add a "list all sites" drawer that opens under the widget.
- A starfield ring badge that sparkles when you press random.
