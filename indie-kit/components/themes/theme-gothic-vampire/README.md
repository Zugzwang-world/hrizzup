# Theme: gothic crimson night
A black-and-crimson gothic homepage skin with double-ruled frames, a crescent moon, candle glow and serif ornaments.

## What it is
A Victorian-gothic skin: near-black walls with faint wallpaper stripes, double-ruled crimson frames with small ❦ ornaments, small-caps serif headings, a crescent moon and a flickering candle in the banner.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-gothic-vampire` - root, the whole homepage shell, holds the tokens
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
| `--ik-candle` | candle flame glow colour |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. The candle flame flickers on a 2.2 second loop; reduced motion holds it still.

## Accessibility
Body text is warm off-white on near-black (over 14:1); links use a light rose that clears 4.5:1. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Replace crimson with deep violet for a "witching hour" version.
- Add a CSS bat silhouette gliding across the banner.
- Turn the counter into Roman numerals via a small script.
