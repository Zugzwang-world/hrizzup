# Webring neighbour line
A one-line webring footer: ring name between pixel lanterns, seven pipe-split neighbours, prev/next buttons and a note on the lit site.

## What it is
The humblest webring widget: a single line at the foot of the page showing the ring's name and the sites around yours, split by vertical bars. Ours adds prev/next buttons that slide the window around the ring, highlights whichever site sits in the centre (the "lit lamp"), and prints that member's one-line description underneath. The demo stages it at the foot of a diary page, between the last post and the visitor counter.

## Seen on
- [hello-room.neocities.org](https://hello-room.neocities.org/): a horizontal ring with its name, about seven neighbours separated by bars, and a make-your-own link. Ours is an original rebuild of the idea, in our own code.

## Anatomy
- `.ik-webring-pipe-neighbour-line` - the nav root with `data-ik-members` and `data-ik-show`
- `__name` - ring title, flanked by two `__lamp` spans (pure-CSS pixel lanterns)
- `__list` - the script fills it with links; the pipes come from CSS
- `__controls` with `__step` buttons and `__make` link
- `__status` with `__here` and `__note` - names the centre site and its description

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and base size |
| `--ik-bar-bg` | background |
| `--ik-text`, `--ik-muted` | text and status-line colours |
| `--ik-link`, `--ik-link-hover` | link colour, hover colour and focus ring |
| `--ik-pipe` | the bar separators and button shadows |
| `--ik-here` | highlight on the centre site |
| `--ik-edge` | double rules and lantern frame |
| `--ik-glass` | lantern glow |
| `--ik-speed` | pulse speed of the glow and lanterns |

Slots: `data-ik-members` (bar-separated names), `data-ik-notes` (bar-separated one-liners in the same order, also used as link titles), `data-ik-show` (how many to display, default 7), the ring name and the make-your-own link. On a real site, paste the ring host's static links and drop the script.

## Behaviour
The script renders the neighbours around a centre index, wrapping at both ends. Clicking a neighbour makes it the centre; prev/next move one step; the status line shows the centre's note. The centre is saved under `ik:webring-pipe-neighbour-line`. Reduced motion removes the glow and the lantern pulse.

## Accessibility
Links are native; focus is visible and returns to the centre site after a click. The current site has `aria-current`. Arrow buttons have labels.

## Remix ideas
- Neon sign version with glowing tube lettering and flicker-free steady colours.
- Paper-ticket version where the pipes become perforations.
- Compact two-neighbour version for a narrow sidebar, with the ring name as a badge.
