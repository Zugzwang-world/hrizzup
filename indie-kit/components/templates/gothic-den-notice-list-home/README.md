# Gothic den home with comfort notices
A candle-lit artist's den: welcome card, up-front comfort notices, updates, friends and a webring bar.

## What it is
A starter home page for an artist who wants visitors to feel safe before they browse. All names and text are invented.

## Seen on
[devils.gay](https://devils.gay): borrows the structure (welcome, notices, updates, friends, webrings) and the candid mood. Original rebuild, nothing copied.

## Anatomy
1. `__header` - crest and site title
2. `__about` - welcome card (about-me-card)
3. `__notices` - advisory, tech note, promise, calm toggle (notice-warning-boxes)
4. `__updates` - latest updates (changelog-update-log)
5. `__friends` - friends and affiliates (neighbours-affiliates-list)
6. `__webring` - prev, random and next links (webring-nav-bar)
7. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-ink` | text |
| `--ik-accent`, `--ik-accent-2` | red and gold accents |
| `--ik-border` | box borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-glow` | title glow |
| `--ik-flicker-time` | flicker speed (3s to 8s) |

Slots: each section's text and the `RING` list in script.js.

## Behaviour
Webring links cycle a list of sites. The calm button removes the glow and flicker and stores the choice under `ik:gothic-den-notice-list-home`. Reduced motion stops the flicker.

## Accessibility
Real links and buttons, visible focus, `aria-pressed` on the toggle, contrast above 4.5:1, no flashing.

## Remix ideas
- A pastel "sun-bleached ruin" palette.
- Turn the notices into a collapsible FAQ.
- Make the friends list a grid of 88x31 buttons.
