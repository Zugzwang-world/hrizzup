# Theme: Y2K cyber silver
A brushed-silver and acid-lime homepage skin with floating bubbles, pill buttons and an LCD counter.

## What it is
A complete Y2K skin for the shared sample homepage: brushed silver, acid lime, glossy pill buttons, drifting translucent bubbles and a glowing LCD visitor counter. Chunky condensed headings sit on dark steel plates.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-y2k-cyber` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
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
| `--ik-bg2` | darker silver for gradients |
| `--ik-dark` | dark steel for banner and counter |
| `--ik-focus` | keyboard focus ring |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. The bubbles drift with a slow CSS float animation; with reduced motion they sit still.

## Accessibility
Dark text on pale silver and lime-on-steel headings keep contrast above 4.5:1. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Swap lime for hot orange and call it a sunset-chrome fan site.
- Make the bubbles bigger and tint them pink for a candy-cyber version.
- Replace the LCD counter with a spinning CSS globe.
