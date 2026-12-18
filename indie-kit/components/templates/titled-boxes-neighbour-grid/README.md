# Titled boxes neighbour grid
A friendly, link-rich single-column homepage of titled boxes, with a huge neighbour button grid and an old-animation player.

## What it is
A starter home page for an animation fan. Navigation at the top and bottom, and titled boxes in between: favourites, videos, a canvas animation player, a hundred friend buttons, webrings, a changelog and a redirect stub. All content is invented.

## Seen on
[thenitpickycat.neocities.org](https://thenitpickycat.neocities.org) - its stack of titled content boxes between a repeated seven-link nav, with a very large neighbour button wall, webrings and a changelog.

## Anatomy
Root: `.ik-titled-boxes-neighbour-grid`. Sections in page order, with the kit pattern each one corresponds to:
- `__header` - site title and tagline (pattern: `header`)
- `__nav (top)` - seven text links with the current page marked (pattern: `navbar-button-row`)
- `__welcome` - greeting box (pattern: `welcome`)
- `__favs` - favourite cartoons list (pattern: `favourites`)
- `__videos` - three highlighted videos with title, date, platform links and a mini player (pattern: `video-highlights-box`)
- `__player` - old animation player, a small canvas emulator (pattern: `flash-emulator`)
- `__others` - a hundred neighbour 88x31 buttons (pattern: `button-wall-88x31`)
- `__linkback` - own button with embed code underneath (pattern: `link-back-button-code`)
- `__rings` - two webring widgets with prev, random and next (pattern: `webring-nav-bar`)
- `__changelog` - dated list of site changes (pattern: `changelog-update-log`)
- `__stub` - a guestbook redirect stub page (pattern: `redirect-stub-page`)
- `__contact` - icon links to profiles (pattern: `contact-links-card`)
- `__nav (bottom)` - the same navigation repeated in the footer (pattern: `navbar-button-row`)
- `__footer` - sign-off (pattern: `footer`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page column background (cream) |
| `--ik-surface` | box background |
| `--ik-text` | body text |
| `--ik-muted` | quiet text |
| `--ik-accent` | orange accents and shadows |
| `--ik-accent-2` | teal for title and nav |
| `--ik-border` | box outline |
| `--ik-title-bg` | box title bar background |
| `--ik-title-fg` | box title text |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-btn-font` | neighbour button font |
| `--ik-btn-a` | button colour 1 (dark) |
| `--ik-btn-b` | button colour 2 (dark) |
| `--ik-btn-c` | button colour 3 (dark) |
| `--ik-btn-d` | button colour 4 (light) |
| `--ik-btn-e` | button colour 5 (light) |
| `--ik-btn-f` | button colour 6 (light) |
| `--ik-btn-fg-on-dark` | text on dark buttons |
| `--ik-btn-fg-on-light` | text on light buttons |
| `--ik-btn-edge` | button outline |

Slots: title and tagline; seven nav links (header and footer); welcome text; favourites list; three video highlights (title, date, platform links); 100 neighbour buttons; own button and embed code; two webring member lists (data-members); changelog entries; contact links.

## Behaviour
Each video box is a pretend player: play toggles a short animation, the seek bar scrubs a 12-second clock. The animation player draws a running cat on a canvas, with play, step and speed controls, and pauses when the tab is hidden. Webring buttons move through a member list. The redirect stub counts down but stays on the page. Nothing is stored. Reduced motion starts the canvas paused and stops decorative loops.

## Accessibility
All controls are real buttons, selects and range inputs with focus rings; the canvas has an accessible label; ring and counters are polite live regions where they change; contrast is at least 4.5:1.

## Remix ideas
- A dark cinema version with film-strip frames for the video boxes.
- Replace cartoons with a bird-watching log and the animation player with a photo slideshow.
- Fold the 100-button grid into a scrolling marquee for narrow screens.
