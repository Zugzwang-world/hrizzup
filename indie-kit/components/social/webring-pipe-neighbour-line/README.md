# Webring neighbour line
A one-line webring: ring name, seven neighbours separated by pipes, and a make-your-own link.

## What it is
The humblest webring widget: a single line at the foot of the page showing the ring's name and the sites around yours, split by vertical bars. Ours adds two small arrows that slide the window around the ring, and highlights whichever site sits in the centre.

## Seen on
- [hello-room.neocities.org](https://hello-room.neocities.org/): a horizontal ring with its name, about seven neighbours separated by bars, and a make-your-own link. Ours is an original rebuild of the idea, in our own code.

## Anatomy
- `.ik-webring-pipe-neighbour-line` - the nav root with `data-ik-members` and `data-ik-show`
- `__name` - ring title
- `__list` - the script fills it with links; the pipes come from CSS
- `__controls` with `__step` buttons and `__make` link
- `__status` and `__here` - names the centre site

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and base size |
| `--ik-bar-bg` | background |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-pipe` | the bar separators |
| `--ik-here` | highlight on the centre site |
| `--ik-edge` | top and bottom rules |

Slots: `data-ik-members` (bar-separated names), `data-ik-show` (how many to display, default 7), the ring name and the make-your-own link. On a real site, paste the ring host's static links and drop the script.

## Behaviour
The script renders the neighbours around a centre index, wrapping at both ends. Clicking a neighbour makes it the centre; arrows move one step. The centre is saved under `ik:webring-pipe-neighbour-line`. Reduced motion removes the glow.

## Accessibility
Links are native; focus is visible and returns to the centre site after a click. The current site has `aria-current`. Arrow buttons have labels.

## Remix ideas
- Neon sign version with glowing tube lettering and flicker-free steady colours.
- Paper-ticket version where the pipes become perforations.
- Compact two-neighbour version for a narrow sidebar, with the ring name as a badge.
