# Webring 'explore...' widget
A round webring widget introduced by a hand-lettered 'explore...' label: six member badges on a ring with prev, random and next buttons.
## What it is
A small sidebar box. A tilted "explore..." label with pulsing dots invites visitors in; below it six member sites sit as glyph badges around a dashed ring, the current one lit gold. A card names the current site and what it is about, and three buttons step through the ring.
## Seen on
Observed on [transring.neocities.org](https://transring.neocities.org/): the ring widget is introduced by an "explore..." label. Ours is an original rebuild of the idea with an invented ring.
## Anatomy
- `.ik-webring-explore-label-widget` - root, holds tokens and `data-ik-active`
- `__label` and `__dots` - the "explore..." heading and its three pulsing dots
- `__ring`, `__orbit`, `__members`, `__node` - the circle and its six buttons
- `__hub`, `__ringname`, `__count` - the centre text
- `__card`, `__site`, `__blurb` - the current member's link and description
- `__nav`, `__btn` - prev, random and next
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-label-font` | body and label fonts |
| `--ik-bg`, `--ik-edge` | widget background and gold border |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-node`, `--ik-node-on`, `--ik-node-on-text` | badge colours |
| `--ik-ring`, `--ik-ring-size` | ring colour and size (240px to 360px) |
| `--ik-turn-time` | highlight transition (0.1s to 0.8s) |

Slots: the label, the ring name, the six member buttons (name, blurb, glyph) and the starting member. The layout expects exactly six members.
## Behaviour
Clicking a badge, or prev, next or random, highlights that member and updates the card and the count. The last position is stored in `localStorage` under `ik:webring-explore-label-widget`. A real ring would set the card link's `href` to each member's address. Reduced motion stops the dots and the colour fade.
## Accessibility
Buttons are labelled with each site's plain name, the current one has `aria-current`, the blurb is announced politely, and everything is reachable by keyboard with a visible outline. Touch targets are at least 36px.
## Remix ideas
- A planet-and-moons version with the ring as an orbit on a starfield.
- A pastel flower wheel where each member is a petal.
- A train-line diagram with stops instead of a circle.
