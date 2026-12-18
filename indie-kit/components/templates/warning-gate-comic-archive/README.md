# Warning gate comic archive
An early-web fan archive with a warnings entrance, a hopping sprite as the "enter" button and a plain text-link home.

## What it is
Two pages in one file. The gate is a centred column: title, intro, three bold warnings, a pixel sprite that is the way in, and a best-viewed note. Entering swaps to the home view: a text nav bar, an asterisk rule, a scrolling band of tiny repeated icons with a bold label, a bracketed-date update list. Under both, a wall of 24 small 88x31 badges and a footer with an opt-in music switch.

## Seen on
[ranfren.neocities.org](https://ranfren.neocities.org): borrows the structure and mood of a warning-gated fan archive (entrance with stacked warnings, sprite as the enter button, text nav, icon-tile news band, dated link list, badge wall). The comic, sprite, text and badges are all invented.

## Anatomy
1. `__gate` (`__title`, `__intro`) - `splash-enter-page`
2. `__warnings` - `notice-warning-boxes`
3. `__enter` with `__sprite` - the clickable sprite entrance (`splash-enter-page`)
4. `__nav` - `navbar-button-row`
5. `__stars` - asterisk rule under the nav
6. `__strip` with `__track` and `__striplabel` - `icon-tile-news-strip`
7. `__log` - `changelog-update-log`
8. `__wall` with `__badge`s - `button-wall-88x31`
9. `__footer` with `__music`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg` | starfield page background |
| `--ik-surface` | panel colour |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-accent` | title, dates, current page |
| `--ik-warn-bg`, `--ik-warn-text` | warning boxes |
| `--ik-border` | panel borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: comic and site names, the three warnings, nav labels, log entries, badge text. The sprite is a 12 by 13 letter grid at the top of `script.js` (`ROWS`, `COLORS`).

## Behaviour
Clicking the sprite (or its "with the beeps" link) hides the gate and shows the home view; "back to the warnings" returns. The beeps are a looping square and triangle tune made with WebAudio, started only by that click or the music button, and stopped when the tab hides. Nothing is stored.

## Accessibility
Gate and home are real sections; hidden views are removed from the tab order; focus moves to the nav on entering. Warnings use text, not colour alone. Hopping and the strip stop under reduced motion.

## Remix ideas
- Pastel version for a diary: peach warnings, a heart sprite, cloud badges.
- Dark-academia library: sepia gate, a quill sprite, ink-stamp badges.
- Replace the sprite with a pixel door that opens before the page changes.
