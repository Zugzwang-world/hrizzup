# Y2K stamp wall splash
A glittery splash page whose big button opens the home page, over a wall of sixty collectable stamps.

## What it is
A maximalist 2000-era landing page. A chrome-and-bubblegum title, one pulsing "click here 2 enter" button flanked by pointing hands, two mirrored angels around a glittering welcome, a row of image-style link buttons, a plain info and contact card, and a dense wall of 99 by 56 stamps in twelve designs. Entering reveals a welcome-home panel; stamps can be collected and are remembered.

## Seen on
[y2kid.xyz](https://y2kid.xyz): borrows the structure and mood of a splash stack (title, animated enter button as the only way in, angel pair around the intro, link-button row, plain contact info, huge stamp wall). Text, art and every stamp here are invented.

## Anatomy
1. `__top` (`__ticker`, `__title`, `__sub`) - title block
2. `__enter` with `__button` - `splash-enter-page`
3. `__welcome` with two `__angel`s and `__glitter` - `sparkle-glitter-text`
4. `__links` with `__gifbutton`s - `icon-button-nav`
5. `__home` (revealed on enter)
6. `__info` - `contact-links-card`
7. `__wall` with `__stamps` and `__stamp--1` to `--12` - `stamps-99x56-set`
8. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg` | page background under the stars |
| `--ik-surface` | panel colour |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-2` | pink and cyan accents |
| `--ik-border` | panel outline |
| `--ik-glow` | title and button glow |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: title, subtitle, welcome text, link labels, contact lines, stamp texts. Add a stamp by copying any `<li>` and choosing one of the twelve designs.

## Behaviour
The enter button (and "welcome!") reveals the home panel and moves focus to it; "back to the splash" hides it. Each stamp toggles collected state and the count updates; the set is saved in `localStorage` under `ik:y2k-stamp-wall-splash`. "Empty my collection" clears it.

## Accessibility
All controls are links or buttons with visible focus rings. Stamp text is high contrast on each design. The ticker, pulse, floating angels, glitter and holographic stamp stop under reduced motion.

## Remix ideas
- Goth version: black and blood-red chrome, bat angels, candle stamps.
- Soft pastel kawaii: cream panels, cloud button, sticker-sheet stamps.
- Turn the stamp wall into an achievements shelf for a game fan page.
