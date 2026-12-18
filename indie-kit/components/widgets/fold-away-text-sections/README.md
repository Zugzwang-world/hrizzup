# Fold-away text sections
Text sections that each end with a small "click once to hide text" line which folds that section away, plus a fold-all link.

## What it is
A personal page where every block of writing ends with its own tiny hide link. Click it and the block slides shut, leaving only the heading; the link flips to an unfold line. A footer link folds or unfolds everything at once.

## Seen on
- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/) - text sections that end with a "click once to hide text" line. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-fold-away-text-sections` - root and tokens (an avocado-shaped card)
- `__title`, `__tag` - page heading and tagline
- `__section` - one block, with `__heading`
- `__body` and `__inner` - the folding area
- `__toggle` - the hide / unfold line at the end of each block
- `__foot`, `__all` - the fold-everything link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-flesh`, `--ik-skin`, `--ik-stone` | halo, frame and heading colours |
| `--ik-fold-time` | fold speed |

Slots: titles, section text, and the two label strings as `data-ik-hide-label` and `data-ik-show-label` on the root. Add a section by copying one `__section` with a fresh `id` on its body and the same id in `aria-controls`.

## Behaviour
Clicking a toggle folds its own section (grid-row animation) and swaps the label. The fold-all link folds everything, or unfolds if all are folded. Nothing is stored. Reduced motion removes the animation.

## Accessibility
Toggles are real buttons with `aria-expanded` and `aria-controls`. Folded content is marked `inert`, so keyboard and screen readers skip it. Focus rings are visible.

## Remix ideas
- A paper-scroll look where folding rolls the text up like a window blind.
- A terminal skin with `[-]` and `[+]` markers.
- Remember folded sections in localStorage so the page opens as you left it.
