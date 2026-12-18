# Ghost ring two-row bar
A webring bar with a floating ghost between "previous" and "next", plus a second row of plain text links: prev, rand, next.

## What it is
A spooky webring navigation widget. The top row is the big graphic bar (previous, ghost home, next); the bottom row is the compact text fallback for when graphics don't load. The demo steps through five invented member sites and shows where you are.

## Seen on
Observed on [caitsith.neocities.org](https://caitsith.neocities.org/): a ghost-themed ring bar with previous, home and next links plus a second row of prev, rand, next in text. Ours is an original rebuild of the idea, with our own ghost and ring.

## Anatomy
- `.ik-ghostring-two-row-bar` - root nav and tokens
- `__name` - ring title
- `__top`, `__arrow` (`--prev`, `--next`), `__ghost` (`__svg`, `__home`) - the graphic row
- `__bottom` - the text row with prev, rand, next
- `__now`, `__site` - the "you are here" readout
- `__members` - hidden list of member names the demo cycles through

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-bg`, `--ik-edge` | panel and border |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-ghost`, `--ik-ghost-eye` | ghost fill and eyes |
| `--ik-glow` | glow colour |
| `--ik-float` | float speed |

Slots: ring name, member list (the `__members` items), link targets (`data-ik-go` values: `prev`, `next`, `home`, `random`).

## Behaviour
Clicking any link moves through the member list (wrapping), picks a different random member, or returns home, and updates the readout. A real ring would set `href` to the neighbouring site and drop the script. The ghost floats; with reduced motion it stays still and the extra bounce is skipped.

## Accessibility
Plain links in a labelled `nav`, visible focus, a polite readout; the ghost is decorative and its link is labelled.

## Remix ideas
- A pastel cloud ring with a smiling sun.
- A pixel space-invader ring bar with an arcade font.
- A minimal two-line ring footer in monospace.
