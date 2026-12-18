# Several webrings, one shelf
Three webring cards, each with its own previous, random and next links, one using arrow buttons.

## What it is
A paper-zine shelf for people who belong to more than one ring. Every card has a name, "site 7 of 11", and a link set. The demo links do not leave the page: they move your position in the ring and a ticket line announces the neighbour you would have visited.

## Seen on
- [avenue.neocities.org](https://avenue.neocities.org/): several rings with their own previous, random and next link sets, plus an arrow-style pair for another ring. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-webring-multi-ring-sets` - root (a paper sheet with a tape strip)
- `__title`, `__intro` - heading and blurb
- `__rings` holding one `__ring` per ring; `__ring--arrows` swaps words for arrow buttons
- `__name`, `__count` (with `__num`), `__links` - each ring's heading, position and links
- `__ticket` and `__dest` - the live line naming where you would go

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink`, `--ik-line` | paper, text and outlines |
| `--ik-a`, `--ik-b`, `--ik-c` | accent colour per ring |
| `--ik-tape` | the tape strip |

Slots: each ring's `data-ik-ring` (name), `data-ik-members` (bar-separated list of site names), `data-ik-pos` (start), and the link text. In a real site replace `href="#"` with each ring host's own links and delete the script.

## Behaviour
Previous and next wrap around the ring; random never repeats the current site. The position per ring is saved in `localStorage` under `ik:webring-multi-ring-sets`. The ticket text pops in with a stamp animation, which is removed under reduced motion.

## Accessibility
All controls are real links, reachable by keyboard with visible focus. Arrow-only links have `aria-label`s. Destination changes are announced politely.

## Remix ideas
- A single dark, glowing ring bar for a vaporwave site, the three cards shrunk to a footer row.
- Cosy stationery version with stamps and postmarks instead of tape.
- A pixel-art version where each ring is a little train line and the links are stations.
