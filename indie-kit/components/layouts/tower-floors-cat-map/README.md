# Tower floors with a wandering cat
A cross-section of a little brick building: library, gallery and about-me rooms sit on floors, and a cat roams between them.

## What it is
A page shell built as a building seen from the side. Each floor is a room strip with icons that link to sections. A cat button climbs between floors when poked, and sometimes wanders by itself.

## Seen on
[pseudepigraph.neocities.org](https://pseudepigraph.neocities.org/): a cross-section building with sections as icons and a cat between floors. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-tower-floors-cat-map` - root, tokens, `data-ik-floors`
- `__header`, `__title`, `__sub`
- `__building` with `__roof` and several `__floor`s (each has a `__sign`)
- `__room` - a link with an `__icon` (`--books`, `--frame`, `--me`)
- `__cat` and `__meow` - the roaming cat and its speech bubble

## Customise
| Token | Controls |
|---|---|
| `--ik-brick`, `--ik-brick-dark` | outer walls |
| `--ik-room` | room interior |
| `--ik-ink` | outlines and text |
| `--ik-sign` | floor sign colour |
| `--ik-accent` | focus ring |
| `--ik-cat-speed` | cat travel time |
| `--ik-floor-h` | floor height |
| `--ik-font` | font |

Slots: floors and their rooms; set `data-ik-floors` to match.

## Behaviour
Click the cat to send it to the next floor with a small word. It wanders to a random floor every seven seconds, paused while the tab is hidden. Reduced motion stops the wandering and the travel animation. Nothing is stored.

## Accessibility
Rooms are links; the cat is a labelled button; visible focus rings; no flashing.

## Remix ideas
- A lighthouse with a keeper cat climbing the stairs.
- A spaceship deck map with a robot drifting between decks.
- A dolls' house, each room papered in its own pattern.
