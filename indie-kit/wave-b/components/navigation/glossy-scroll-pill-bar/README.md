# Glossy scrolling pill bar
A row of glossy bubble-pill page links that scrolls sideways when it outgrows its width, with arrow buttons and soft edge fades.

## What it is
A navigation bar for sites that keep growing. Instead of wrapping onto two messy rows or shrinking the text, the pills stay on one line and the strip scrolls sideways. Round arrow buttons nudge it along, soft fades at the edges hint that more pages hide past them, and the current page starts centred in view.

## Seen on
- [00s.neocities.org](https://00s.neocities.org): the site's update log mentions its navigation bar being changed to scroll as pages were added; this is our own glossy take on that idea.

## Anatomy
- `.ik-glossy-scroll-pill-bar`: the bar (a `<nav>`), holding everything.
- `__arrow`: the two round scroll buttons (`data-ik-dir="-1"` or `"1"`).
- `__track`: wrapper that draws the edge fades.
- `__list`: the horizontally scrolling list.
- `__pill`: each page link; `aria-current="page"` marks the current one.

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | pill label font |
| `--ik-ink` | pill text colour |
| `--ik-panel` | pill highlight and current-page text |
| `--ik-glass-top` | light end of the glass gradients |
| `--ik-glass-bottom` | dark end of the glass gradients and edge fades |
| `--ik-deep` | borders, arrows and current-page pill |
| `--ik-pop` | hover border and focus ring |
| `--ik-radius` | bar corner rounding |
| `--ik-speed` | hover and fade timing |

Content slots: the page links, which one is current, the nav's `aria-label`, and `data-ik-center-current="false"` to start at the left instead.

## Behaviour
- Arrow buttons scroll by most of the visible width and dim (`aria-disabled="true"`) at either end.
- The script sets `data-ik-more-left` and `data-ik-more-right` on the bar, which show the edge fades.
- On load the current page is centred in the strip without moving the page itself.
- Nothing is stored. Reduced motion: no smooth scrolling, no hover lift, no fade transition.

## Accessibility
Real links and buttons, reachable by Tab; tabbing to an off-screen pill scrolls it into view. Arrow buttons have labels and stay focusable at the ends. The current page uses `aria-current`. Text meets 4.5:1 contrast.

## Remix ideas
- "Make the pills look like pastel candy with a pink frame and heart-shaped arrow buttons."
- "Turn it into a dark chrome media-player bar with lime text and square arrows."
- "Make it a row of tiny folder tabs that scrolls, with the current tab joined to the page below."
