# Best-viewed badge stack
A vertical stack of "best viewed in..." badges separated by line breaks, in the way people piled them in a sidebar.

## What it is
The classic fine-print column: a warning notice, then four bevelled 88 by 31 buttons (a browser to download, valid-ish HTML, no frames, a screen size), a stamp and a tiny bobbing mail icon. All art is inline SVG, so every badge can be re-coloured and re-lettered, and the whole stack scales with one token.

## Seen on
[liedown1.neocities.org](https://liedown1.neocities.org/): a stack of small badge images (notice, 88x31 buttons, stamp, icon) separated by line breaks. Ours is an original rebuild of the idea, with invented browsers and slogans.

## Anatomy
- `.ik-best-viewed-badge-stack` - root: the stack, with `<br>` between items
- `__notice` - the warning box
- `__btn` with `--fox`, `--ok`, `--frames`, `--res` - the 88x31 buttons (face halves `__top` and `__bot`, bevel `__hi` and `__lo`, lettering `__tx`)
- `__stamp` - the 99x56 stamp
- `__mail` - the icon link

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size of every badge |
| `--ik-ink` | text colour |
| `--ik-notice-bg`, `--ik-notice-fg`, `--ik-notice-edge` | the notice |
| `--ik-link` | link colour |
| `--ik-bevel-hi`, `--ik-bevel-lo` | button bevel |
| `--ik-font` | lettering |

Button colours are set per variant by `--b-top`, `--b-bot`, `--ik-a` and `--ik-k`. Slots: the notice text, each button's text and `aria-label`, the links.

## Behaviour
CSS only. Buttons press in by a pixel on hover and the mail icon bobs in two steps; with reduced motion the icon stays still.

## Accessibility
Each badge is a real link with an `aria-label`; the SVG art is hidden from assistive tech. Focus shows a dotted outline.

## Remix ideas
- A glossy Y2K version with rounded jelly buttons and a rainbow notice.
- A terminal version where the notice types itself and the buttons are green on black.
- Add a "grab my button" box that shows the code for each badge.
