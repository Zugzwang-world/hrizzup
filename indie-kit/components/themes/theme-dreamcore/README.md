# Theme: dreamcore haze
A soft, eerie dreamcore homepage skin: hazy peach-lilac sky, frosted panels, a lone glowing doorway and a tiled liminal floor.

## What it is
A liminal, dreamy skin: a lilac-to-peach hazy sky, soft blurred clouds, a lone glowing doorway behind the title, a pool-tile floor receding at the bottom, and frosted lowercase panels with italic serif headings.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-dreamcore` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__box` - the shared panel class; `__heading`, `__link`, `__badge`, `__count`, `__footer`

- `.ik-theme-dreamcore__photo`: a tilted snapshot card with a CSS-drawn tiled indoor pool and an italic caption.
- `.ik-theme-dreamcore__button`: a pale pill button with a warm halo that brightens on hover (no transition under reduced motion).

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
| `--ik-haze` | warm horizon colour |
| `--ik-glow` | doorway glow colour |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. Two blurred clouds drift slowly (18 to 24 second loops) and the doorway glows gently; reduced motion freezes both.

## Accessibility
All copy sits on 62% white frosted panels over pale backgrounds; the tile floor is a non-interactive overlay behind the content. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Turn it into a night version: dark indigo haze and a warm yellow doorway.
- Replace the doorway with a pool ladder or an escalator.
- Add a slow fade-in of the about text for a "waking up" feeling.
