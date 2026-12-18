# Back-to-top button
A floating paper-rocket button that appears once you have scrolled away and blasts you back to the top.

## What it is
A scrollable field-notes page with a sticky "Blast off!" pill in the corner. The pill hides near the top, slides in after a threshold, shows how far down you are as a percentage, and on click shakes, launches its rocket and smoothly scrolls to the top.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [silvallyplushie.neocities.org](https://silvallyplushie.neocities.org/) - 'Back to top' anchor at the bottom.

## Anatomy
- `.ik-back-to-top-button` - the scrolling root (region), with `data-ik-threshold` and optional `data-ik-scope="window"`
- `__page` - the content (`__h1`, `__lede`, `__end`)
- `__dock` - zero-height sticky strip that keeps the button in the corner
- `__btn` - the button; `__rocket` SVG, `__flame`, `__label` and `__alt` (percentage)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-ink`, `--ik-heading` | page colours |
| `--ik-btn-bg`, `--ik-btn-text`, `--ik-btn-border` | the button |
| `--ik-flame` | rocket flame |
| `--ik-focus` | focus outline |
| `--ik-height` | demo scroll-box height |
| `--ik-launch-time` | rocket launch length |

Slots: the button label, the page content, `data-ik-threshold` (pixels scrolled before it shows), `data-ik-start` (optional starting scroll offset in the boxed version; the demo opens part-way down so the rocket is already visible; delete it on a real page).

## Behaviour
A throttled scroll listener toggles `is-away` and updates the percentage. Click smooth-scrolls to the top (instant with reduced motion) and returns focus to the page. For a whole-page version put `data-ik-scope="window"` on the root and move the dock out into the body. Nothing is stored. Reduced motion removes the slide-in, flame flicker and launch.

## Accessibility
A real button with an `aria-label`; hidden with `visibility` when away from it, so it is not tabbable until visible. The scroll box is focusable and labelled so keyboard users can scroll it.

## Remix ideas
- A sleepy cloud that floats up with a yawn.
- A cat that stretches and leaps to the top.
- An 8-bit "1UP" mushroom bounce.
