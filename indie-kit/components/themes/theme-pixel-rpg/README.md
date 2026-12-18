# Theme: pixel RPG menu
A blue-window pixel RPG homepage skin: stepped pixel borders, a pointing-hand cursor menu, HP bars and a gold counter.

## What it is
A console-RPG menu skin: deep blue starry background, windows with stepped pixel borders and black outlines, an uppercase monospace face, a pointing-arrow cursor on the current menu entry, an HP bar in the status window and pixel-art heart and coin sprites in the banner.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-pixel-rpg` - root, the whole homepage shell, holds the tokens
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
| `--ik-px` | size of one pixel step in borders |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. Sprites bob in two steps, the menu arrow nudges and the footer arrow blinks once every 1.6 seconds; reduced motion removes all of it.

## Accessibility
The sprites are drawn with box-shadow on empty elements that are hidden from assistive tech. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Recolour the windows green and the border gold for a forest-dungeon menu.
- Swap the heart for a pixel potion bottle.
- Add a typewriter effect to the about text with a small script.
