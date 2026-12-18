# Pixel icon toggle strip
Four tiny pixel-icon buttons for dark mode, plain font, reduced motion and sounds, plus a skip-to-content link.

## What it is
A row of small accessibility and comfort switches that sits at the top of a page. Each is a pixel-art icon that changes shape when pressed. The demo page changes colours, fonts and the bouncing blob pet to match.

## Seen on
- [petrapixel.neocities.org](https://petrapixel.neocities.org/): four small toggles at the top for dark mode, font, reduced motion and sounds, with a skip-to-content link. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-pixel-icon-toggle-strip` - root and page shell; `data-ik-dark`, `-font`, `-calm`, `-sound` hold the state
- `__skip` - the skip link, visible only on focus
- `__strip` - the button row; `__btn` each button with `__icon` (an 8 by 8 SVG, `__off` and `__on` groups) and `__label`
- `__head`, `__title`, `__tag` - the page header
- `__content`, `__post` (with `__date` line and `__now` "currently" stickers), `__note`, `__pet` - the page body

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and strip backgrounds |
| `--ik-text`, `--ik-border`, `--ik-icon` | text, outlines, icon fill |
| `--ik-accent` | heading and focus rings |
| `--ik-on-bg`, `--ik-on-text` | pressed button fill and its text and icon (kept at 4.5:1 in both schemes) |
| `--ik-heading-font`, `--ik-body-font` | fonts (the font toggle swaps both) |
| `--ik-bob-time` | pet bounce speed |

Slots: the title, post text and labels. Redraw an icon by editing the rectangles in its SVG.

## Behaviour
Each button flips its flag, updates `aria-pressed` and the root's `data-ik-*` attribute, and saves all four to `localStorage` (`ik:pixel-icon-toggle-strip`). With sounds on, a short synthesized blip plays on each press (created only after a click). On a first visit the calm switch starts on if the system asks for reduced motion.

## Accessibility
Real buttons with `aria-pressed` and visible focus rings. The skip link is the first tab stop and moves focus to the content. Contrast stays above 4.5:1 in both light and dark.

## Remix ideas
- A goth-black strip with tiny skull and bat icons.
- Round bubbly toggles with a sliding knob instead of icons.
- Make the switches control the whole site's theme by moving the data attributes onto the page body.
