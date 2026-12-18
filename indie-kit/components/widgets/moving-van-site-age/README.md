# Moving van site age
A site-history widget where a little van drives between the three hosts a site has lived on, with a live age and a view count.

## What it is
A personal site's backstory as a road trip. Three stops (2004, 2009, 2021) sit under a road; press one and the van drives there while a card below swaps to that era's look and a short story. The header shows the site's age worked out from its birthday, plus a view counter that grows each visit.

## Seen on
A history note listing a 2004 free host, a 2009 site-builder and a 2021 move, with a view count, as seen on [keymapsgb.neocities.org](https://keymapsgb.neocities.org/). This is an original rebuild of the idea, with invented hosts and our own art.

## Anatomy
- `.ik-moving-van-site-age` - root and tokens; `data-ik-born` birthday, `data-ik-views` starting views
- `__head`, `__title`, `__age`, `__views` - heading and live stats
- `__road`, `__van`, `__van-body`, `__wheel` - the CSS van and its road
- `__stops`, `__stop`, `__year`, `__host` - the three buttons
- `__card`, `__card-title`, `__card-body`, `__card-meta` - the era card, re-skinned by `data-ik-era`
- `__foot` - aside

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-serif` | main and era-0 fonts |
| `--ik-ink`, `--ik-paper` | text and card paper |
| `--ik-road`, `--ik-line` | road and its dashes, highlighted stop |
| `--ik-van` | van colour |
| `--ik-era-0-bg`, `--ik-era-1-bg`, `--ik-era-2-bg`, `--ik-era-2-ink` | each era's card |
| `--ik-drive-time` | how long the drive takes |

Slots: the three era texts are in the `ERAS` array in `script.js`; the stop labels are in the HTML.

## Behaviour
The script computes years and months since the birthday, adds one to a locally stored view count (`ik:moving-van-site-age`) and handles stop selection. With reduced motion the van jumps instead of driving and the wheels stay still.

## Accessibility
Stops are real buttons with a pressed state; the era card is a live region so changes are read out. The van is decorative.

## Remix ideas
- Swap the van for a paper boat on a river with three harbours.
- Five stops for a longer history, each card with a screenshot drawn in CSS.
- A night-drive version: dark road, glowing headlamps and a starry card background.
