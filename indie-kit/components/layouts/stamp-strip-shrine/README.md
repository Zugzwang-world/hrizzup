# Stamp strip shrine
Shrine page shell with a logo link, a strip of eleven tiny badges, a five-link nav, the shrine text and a working guestbook.

## What it is
A full fan-page layout for an invented "Shrine of the Patient Moon". The top panel holds a moon logo link and eleven hand-tilted CSS badges; below it a nav, an article and a guestbook you can really sign.

## Seen on
- [jeith.com](https://jeith.com/shrines): a shrine page with a logo link, a strip of about eleven badges, navigation and a guestbook.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-stamp-strip-shrine` - whole page shell and tokens
- `__top` with `__logo` (`__moon`, `__logotext`) and `__stamps` / `__stamp` (+ `--a` to `--f` colourways)
- `__nav` / `__navlink`
- `__main` (article, `__phase`, `__orb`)
- `__book` with `__form`, `__input`, `__sign`, `__entries`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | fonts |
| `--ik-bg`, `--ik-panel` | page and panel colours |
| `--ik-text`, `--ik-accent`, `--ik-link` | text colours |
| `--ik-border` | panel borders |
| `--ik-stamp-w` | badge width |
| `--ik-twinkle-time` | orb pulse |

Slots: badge texts, nav links, article, starting guestbook entries.

## Behaviour
Signing the guestbook adds the entry to the top of the list and remembers the last 20 in `localStorage` (`ik:stamp-strip-shrine`); a real site would post to a server. Nav links move the current-page marker. Badges bounce on hover. Reduced motion stops the bounce and pulse.

## Accessibility
Labelled form fields; entries announced politely; the current page uses `aria-current`; badges are plain text, contrast above 4.5:1. The layout wraps to one column at 320px.

## Remix ideas
- A pastel kawaii shrine with heart badges and glitter dividers.
- A dark gothic shrine with red candle-flame badges.
- A sports-fan shrine with trading-card stamps.
