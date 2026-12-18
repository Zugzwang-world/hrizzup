# Theme: one-bit dithered desktop
A strictly black-and-white homepage skin: dithered desktop, striped title bars, drop-shadowed windows and inverting menus.

## What it is
A strict one-bit look: a dithered chequerboard desktop with crisp white windows, hard drop shadows, horizontal-stripe title bars and a menu bar whose items invert to black on hover and for the current page.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-mac-1bit` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__doodle` - a "doodle of the day" window with two 1-bit pixel trash cans (`__can`, inline SVG drawn in `currentColor`) and a caption
- `__box` - the shared panel class; `__heading`, `__link`, `__badge`, `__count`, `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box and panel background |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour (buttons, bars, highlights) |
| `--ik-accent-text` | text colour on the accent |
| `--ik-border` | border and bevel colour |
| `--ik-heading-font` | heading font stack |
| `--ik-body-font` | body font stack |
| `--ik-link` | link and nav text colour |
| `--ik-dither` | size of one dither cell |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script and no animation. The dither is a repeating conic gradient whose cell size is the --ik-dither token.

## Accessibility
Black text on white is 21:1; text is never placed directly on the dither. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Make the desktop a finer dither (2px) for a smoother grey illusion.
- Invert the whole page for a white-on-black night mode.
- Turn the badges into little bitmap icons with box-shadow pixels.
