# Dark maze hub with theme selector (home page)
A dark one-column hub with grouped links, a lamp-colour selector and a maze mood.

## What it is
A starter home page that opens on a quiet enter splash, then shows a nav with a theme selector, two link groups, status, a now-playing box, eight recent posts, three small buttons and a note wall over faint static.

## Seen on
[bungles.net](https://bungles.net): borrows the dark hub structure and themed link groups. All names, art and words here are invented.

## Anatomy
- `__splash` / `__enter` - click-to-proceed gate (splash-enter-page)
- `__nav` / `__themes` - theme selector (theme-switcher)
- `__group` - link groups, including an ideas map link (new:ideas-map-link)
- `__status` - one-line status
- `__nowplaying` - loads a track (now-playing-card)
- `__posts` - eight dated posts (blog-post-list)
- `__buttons` - three 88x31 buttons (buttons-88x31-set)
- `__comments` - note wall
- `__static` - noise backdrop (tv-static-noise)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text`, `--ik-accent`, `--ik-border` | text, links, borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Themes are `data-ik-theme` values (`ember`, `moss`, `bone`) that override the tokens.

## Behaviour
The selected theme is saved in `localStorage` (`ik:dark-maze-theme-link-groups:theme`). The static redraws five times a second and pauses when the tab is hidden or reduced motion is on. Now playing is faked; swap in a real fetch.

## Accessibility
Everything is keyboard operable with visible focus; the static is hidden from screen readers; the track text is a live region.

## Remix ideas
- Make the maze a seaside lighthouse with blue lamp themes.
- Swap the static for a slow looping candle flame drawn in CSS.
- Turn the link groups into library shelves.
