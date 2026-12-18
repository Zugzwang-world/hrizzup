# Scroll progress retro
A grey 90s reader window with a chunky segmented progress bar in its status line that fills as you scroll.

## What it is
A scrollable text page inside a bevelled desktop-style window. The status bar shows a row of blue blocks, a percentage and a changing caption ("Unfolding...", "Launching...", "Done!") that track how far down the page you are, plus a Top button. The demo text is a silly guide to folding a paper boat.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scroll-progress-retro` - root (the window), tokens, `data-ik-blocks` (how many blocks)
- `__titlebar` (`__icon`, `__name`, `__caps`) and `__menu` - window dressing
- `__page` - the focusable scrolling text
- `__status` > `__label`, `__bar` (blocks are made by the script: `__block`, `.is-on` when lit), `__pct`, `__top`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-page-font` | window and text fonts |
| `--ik-face`, `--ik-light`, `--ik-shadow`, `--ik-dark` | the bevel colours |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar gradient and text |
| `--ik-page`, `--ik-ink` | page and text colours |
| `--ik-block` | colour of a filled block |
| `--ik-blocks-gap` | space between blocks |

Slots: the page content, window title, caption list (`MESSAGES` in `script.js`), block count.

## Behaviour
On scroll (coalesced to one animation frame) the script works out the percentage, lights that share of blocks, updates the percentage text, `aria-valuenow` and the caption. It only does work when the value changes. The Top button scrolls back up (instantly with reduced motion). Nothing is stored; the bar uses no animation, so reduced motion needs no change beyond the scroll jump.

## Accessibility
The bar is a `role="progressbar"` with a value, and the page is a keyboard-scrollable region with a visible focus outline. The Top button is a real button. The block graphics are decorative.

## Remix ideas
- A page-load style "installing..." bar for a fake software changelog.
- Heart-shaped segments filling pink for a kawaii blog post.
- A terminal-style `[#####-----]` bar in green on black.
