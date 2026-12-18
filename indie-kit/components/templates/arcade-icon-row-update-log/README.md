# Arcade icon row with update log (home page)
A one-column retro gaming home page you can fill with your own games, toads and news.

## What it is
A complete starter home page: marquee banner, nine icon buttons, title, badges, update log, goals checklist, arcade strip, link-back button with copyable code and a desktop-icon footer.

## Seen on
[blackmagegaming.com](https://blackmagegaming.com): borrows the single-column order and handmade gaming mood. Everything here is invented.

## Anatomy
- `__banner` - marquee strip (ticker)
- `__nav` / `__icons` - nine icon buttons (icon-button-nav)
- `__title` - site name and tagline
- `__badges` - made-with badges (site-badges-made-with)
- `__updates` - dated log (changelog-update-log)
- `__goals` - checkable list (site-goals-list)
- `__arcade` / `__shots` - pixel screenshot strip (screenshot-gallery-retro)
- `__linkback` - button plus copy box (link-back-button-code)
- `__footer` / `__desktop` / `__tip` - desktop icon with path tooltip (tooltip-balloon)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panel colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings, links |
| `--ik-border`, `--ik-rule` | frame and rules |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: every section's text, the nine nav labels, the four game scenes.

## Behaviour
Goal checkboxes are remembered in `localStorage` (`ik:arcade-icon-row-update-log:goals`). The copy button selects the snippet and copies it. Reduced motion stops the marquee.

## Accessibility
Real links, checkboxes and buttons; tooltip appears on hover and focus; each game scene has a text label.

## Remix ideas
- Swap to a green phosphor palette for a terminal-flavoured shrine.
- Turn the arcade strip into a recipe card strip for a food diary.
- Make the nine icons a row of tiny pixel sprites.
