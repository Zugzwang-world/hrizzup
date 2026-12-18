# Fan-site badge trio
Three hand-drawn 88x31 badges for a fan site: a fan-club button, a webring badge with working arrows and a content-rating badge.

## What it is
The little shelf of badges in a fan shrine's sidebar. The fan button links out, the webring badge steps through the ring's members, and the rating badge opens a one-line explanation of its rating. Every badge is drawn with CSS and inline SVG at 4x, so it stays crisp and recolours through tokens.

## Seen on
- [webforests.neocities.org](https://webforests.neocities.org/home): fan-site buttons, a webring badge and a content-rating badge. Ours is an original rebuild of the idea, with an invented fan site and our own art.

## Anatomy
- `.ik-fan-site-badge-trio` - root, tokens and `data-ik-members` (ring member names separated by `|`)
- `__shelf` / `__slot` - the list and one badge with its caption
- `__badge--fan` with `__shroom`, `__words` - the fan-club button
- `__badge--ring` with two `__arrow` links and `__visit` (the status line) - the webring badge
- `__badge--rating` with `__grade`, plus `__legend` - the rating badge and its explanation

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of captions and badge text |
| `--ik-unit` | one badge pixel; each badge is 88 x 31 of these |
| `--ik-wood`, `--ik-wood-light`, `--ik-wood-dark` | the shelf board and its bevel |
| `--ik-ink`, `--ik-cream` | light text and paper colours |
| `--ik-moss`, `--ik-moss-dark` | fan badge stripes |
| `--ik-sky`, `--ik-sky-light` | webring badge gradient |
| `--ik-rose` | mushroom cap |

Slots: ring members in `data-ik-members`, the badge words, the rating legend.

## Behaviour
The arrows move through the member list and wrap around, updating the status line. The rating badge toggles its legend and `aria-expanded`. Nothing is stored. No animation.

## Accessibility
Arrows and the fan badge are real links with labels, the rating badge is a real button with `aria-expanded`, and the ring status is a polite live region. Focus rings are visible.

## Remix ideas
- A sci-fi fan site: neon edges, a rocket instead of the mushroom, rating "T for Tentacles".
- Pastel idol-fan shrine with heart arrows and a sparkly G.
- Swap the webring for a "best friends" badge that cycles through photo credits.
