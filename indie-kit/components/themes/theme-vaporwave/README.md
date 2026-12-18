# Theme: vaporwave sunset
A pink-and-teal vaporwave homepage skin with a striped sun, a perspective grid floor and floating geometric relics.

## What it is
A vaporwave skin: a striped sunset sun rising behind the title, a scrolling neon grid floor, and an original sphere and triangle floating where marble busts would sit. Boxes get hard offset teal shadows.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-vaporwave` - root, the whole homepage shell, holds the tokens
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
| `--ik-sun-a` | top of the sun gradient |
| `--ik-sun-b` | bottom of the sun gradient |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. The floor grid creeps and the two shapes bob using CSS; reduced motion freezes them.

## Accessibility
Light text on deep purple clears 4.5:1 and the pink and teal accents are used on dark backgrounds only. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Switch the palette to blue-and-orange for a synthwave drive-in version.
- Replace the sphere with a CSS cube and the triangle with a ring.
- Add a slowly scrolling katakana-style marquee under the nav.
