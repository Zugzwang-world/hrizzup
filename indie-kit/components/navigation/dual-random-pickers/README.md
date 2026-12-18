# Dual random pickers
Two hi-fi decks, one for a random game and one for a random video, each with a skip-animation box and leave-out checkboxes.

## What it is
A "surprise me" navigation block for sites with more than one kind of thing to explore. Each deck keeps its own pool. Tick "leave out" boxes (scary, long, cats...) and the pool shrinks; press Pick and the amber display shuffles names, slows down and lands on one, which appears as a link. If you are in a hurry, "skip the animation" jumps straight to the answer. Both settings are remembered.

## Seen on
[jamesland.org](https://jamesland.org/) offers separate random game and random video pickers with skip-animation and exclude checkboxes. This is an original rebuild of the idea, with our own rack design, items and copy.

## Anatomy
- `.ik-dual-random-pickers` - root and tokens
- `__title`, `__rack` - heading and the grid of decks
- `__deck` (with `data-ik-deck`, `data-ik-verb`) - one picker
- `__name`, `__lcd`, `__result`, `__go` - title with activity light, shuffling display, spoken result and the destination link
- `__row`, `__pick`, `__check` - Pick button and the skip tick box
- `__leave`, `__count` - the exclude fieldset and the pool size
- `__tape`, `__log` (with `data-ik-log`) - a lined strip listing the last three picks, newest first
- `__plate` - the brass nameplate under the rack
- a hidden `ul` with `data-ik-pool` holds the items; each `li` carries `data-tags`

## Customise
| Token | Controls |
|---|---|
| `--ik-panel`, `--ik-panel-dark`, `--ik-panel-light` | metal face and its bevel |
| `--ik-lcd-bg`, `--ik-lcd-ink` | the display |
| `--ik-button` | Pick button |
| `--ik-ink` | label text |
| `--ik-led` | activity light |
| `--ik-font`, `--ik-mono` | fonts |

Slots: items and tags in each hidden list, the `data-ik-exclude` values (they must match tags), and the verb on the link.

## Behaviour
Pick filters the pool by the ticked exclusions, avoids repeating the last result, then shuffles names with slowing steps before landing. Each landing is added to the deck's "last picks" strip (three kept, not stored). The link replaces `href="#"` in a real site. Skip and exclusion choices are stored under `ik:dual-random-pickers`. With reduced motion the result is instant.

## Accessibility
Real buttons, checkboxes and a fieldset with a legend. The rapidly changing display is `aria-hidden`; only the final choice is announced through a polite live region, and focus moves to the result link. The Pick button is disabled while shuffling or when nothing is left.

## Remix ideas
- A one-deck "random zine page" picker in a cereal-box style.
- A slot-machine version with three reels and a pull lever.
- A tarot-card spread that deals three random pages face down.
