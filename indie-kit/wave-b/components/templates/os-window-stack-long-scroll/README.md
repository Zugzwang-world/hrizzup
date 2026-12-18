# Window-stack long scroll home page
A long one-page homepage where every section is a retro OS program window: greeting viewer, bio, project, log, jukebox, gallery, help, links.

## What it is
A complete starter homepage for someone who loves old desktop computers. The page is one long scroll of grey bevelled windows on a dotted blue desktop, and each window is named like a program or file (PICVIEW.EXE, CHANGES.LOG, LAGOON.HLP), so reading the page feels like opening things on an old machine. The invented owner, Ori, keeps pixel art, tiny desk software and glossy 3D renders here.

## Seen on
[crystalsweb.neocities.org](https://crystalsweb.neocities.org) - the idea of one long page of program-named windows in an old-computer mood; every word, name and picture here is new.

## Anatomy
1. `__menubar` - site name and jump links (`navbar-button-row`)
2. `__welcome` - picture-viewer window with pixel art, greeting, big-screen note and a scroll prompt (`window-win9x`, `scroll-down-prompt`)
3. `__about` - notepad window with a short bio (`about-me-card`)
4. `__project` - project spotlight with a working app switcher (`project-showcase-window`)
5. `__updates` - scrolling dated log, newest first (`changelog-update-log`)
6. `__music` - player that loads only on click and plays a synthesized tune (`video-embed-facade`)
7. `__renders` - gallery of CSS-drawn glossy objects with captions (`masonry-gallery`)
8. `__help` - help-file topics that open with buttons (`accordion-details`)
9. `__tutorial` - how-to with a two-column table (`stats-table-retro`)
10. `__watchlist` - film and TV picks (`favourites-media-shelf`)
11. `__timeline` - device timeline grid by year (`device-timeline-grid`)
12. `__toybox` - little looping animations offered as downloads (`gif-download-shelf`)
13. `__links` - recommended sites with a special hover cursor (`sidebar-link-boxes`, `cursor-custom-set`)
14. `__footer` - credits and a please-credit-me note (`credits-list`)

Every window shares `__win`, `__title` (title bar with fake control glyphs) and `__body`, so a section can be removed or moved without touching the others.

## Customise
| Token | Controls |
|---|---|
| `--ik-desk` | desktop blue behind panels and timeline tiles |
| `--ik-face` | window face grey |
| `--ik-light`, `--ik-dark` | bevel edges, paper white and rules |
| `--ik-title-bg`, `--ik-title-fg` | title bar start colour, dark panels and their text |
| `--ik-ink` | body text |
| `--ik-accent` | fuchsia dates, title bar end, text selection |
| `--ik-glow` | lime screen text |
| `--ik-mark` | yellow notes and pressed buttons |
| `--ik-font`, `--ik-mono` | interface and monospace fonts |
| `--ik-speed` | speed of the small loops |

Slots: menu bar, welcome window, about, project, update log, music, renders, help topics, tutorial table, watchlist, timeline, toybox, links, footer.

## Behaviour
The help topics open and close with buttons. The project's dock buttons and the "Switch app" button change the active program shown on the little screen. The jukebox shows only a button until clicked; then a Play button synthesizes a short six-note tune with WebAudio. Selected text turns fuchsia and yellow. Links in the links window show a different cursor on hover.

## Accessibility
All controls are real buttons and links with a dotted focus ring; help buttons expose `aria-expanded`, dock buttons `aria-pressed`, and the screen and player text are polite live regions. Nothing plays sound without a click. With reduced motion the scroll arrow and toybox loops stand still. Text keeps at least 4.5:1 contrast.

## Remix ideas
- Swap the grey for pastel lilac and the blue desktop for mint to make a kawaii OS homepage.
- Turn the windows dark with green text for a terminal-themed version.
- Add a taskbar at the bottom whose buttons jump to each window.
