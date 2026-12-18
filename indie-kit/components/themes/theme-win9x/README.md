# Theme: grey bevel desktop
A classic grey-bevel and teal-desktop homepage skin: navy title bars, raised buttons, sunken fields and a taskbar footer.

## What it is
A desktop-era skin: teal desktop, grey windows with raised bevels, navy gradient title bars, sunken white fields and a taskbar for a footer. The banner is a window; each box is a window pane.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-win9x` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__desktop` - a row of four desktop shortcuts (`__icon`: a small inline SVG and a label) sitting on the teal under the main windows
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
| `--ik-title-bar` | window title bar colour |
| `--ik-hi` | bevel highlight |
| `--ik-shadow` | bevel dark edge |
| `--ik-title-bar-end` | right end of the title-bar gradient |
| `--ik-title-text` | title-bar and desktop-icon label text |
| `--ik-lcd` | visitor-counter digit colour |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script and no animation. The badges depress when clicked with a pure CSS :active state.

## Accessibility
Black on silver grey is above 10:1; white on navy title bars is above 12:1. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Recolour the title bars from navy to burgundy for a different desktop scheme.
- Add a pretend error dialog in the corner with a working Close button.
- Make the taskbar clock live with a tiny script.
