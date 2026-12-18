# Theme: loud tiled homepage
A gloriously loud tiled-background homepage skin made accessible: solid readable panels, rainbow banner, construction stripes and a marquee.

## What it is
The loud personal-homepage look done responsibly: a garish tiled background, rainbow gradient title, ridged and doubled borders, rainbow nav buttons and a construction-tape footer, with every sentence on a solid readable panel.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-geocities-chaos` - root, the whole homepage shell, holds the tokens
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
| `--ik-tile-a` | first tile colour of the background |
| `--ik-tile-b` | second tile colour |
| `--ik-tile-c` | third tile colour |
| `--ik-focus` | keyboard focus ring |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. Two decorative stars spin in eight steps every 3 seconds, far under the flash limit, and stop under reduced motion.

## Accessibility
Navy on cream and black on bright buttons all exceed 4.5:1. The rainbow title sits on black. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Swap the tiles for a starfield GIF-style pattern and call it "space geocities".
- Calm the palette to two colours for a "polite chaos" version.
- Add a scrolling marquee strip in the footer with a JS-free CSS animation.
