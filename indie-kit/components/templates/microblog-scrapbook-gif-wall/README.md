# Scrapbook gif wall
A dense, lowercase scrapbook homepage: link lists, a text playlist with a retro player and a 150-tile wall of tiny gifs.

## What it is
A starter for a diary, dream-log or art hub. A single column with a taped banner, labelled link lists and a text-only tracklist that really plays, then a huge flowing wall of tiny pixel gifs as the page body. Everything is invented.

## Seen on
[abnormalsweater.neocities.org](https://abnormalsweater.neocities.org) - its single long hub (banner, gif row, bold lowercase link lists, tracklist) whose body is an enormous packed wall of tiny gifs, ending in a footer of small buttons.

## Anatomy
Root: `.ik-microblog-scrapbook-gif-wall`. Sections in page order, with the kit pattern each one corresponds to:
- `__banner` - painted banner with a taped-on title and subtitle (pattern: `banner`)
- `__gifrow` - a row of eight tiny animated pixel gifs (pattern: `animated-tile-wall`)
- `__dir` - two bold lowercase labelled bullet lists: inside sections and outside profiles (pattern: `link-directory-categorized`)
- `__intro` - the personal introduction (pattern: `intro`)
- `__music` - albums and tracks as a text list; each track plays (pattern: `player-playlist`)
- `__webamp` - the "player page", a skinned desktop-player window that opens in place (pattern: `webamp-player-page`)
- `__wallbox` - about 150 small mixed-size tiles and gifs, with diary, dreams and letters label tiles (pattern: `animated-tile-wall`)
- `__footer buttons` - seven 88x31 style buttons (pattern: `button-wall-88x31`)
- `__updated` - plain last-updated line (pattern: `last-updated-stamp`)
- `__chatline` - chatbox offered as an outbound link, not embedded (pattern: `chatbox-shoutbox`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background (washed lilac) |
| `--ik-surface` | list and music box background |
| `--ik-text` | body text |
| `--ik-muted` | quiet text |
| `--ik-accent` | links and bullets (raspberry) |
| `--ik-border` | outlines and shadows |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-btn-font` | footer button font |
| `--ik-tile-size` | size of one gif-wall tile |
| `--ik-btn-a` | button colour 1 (dark) |
| `--ik-btn-b` | button colour 2 (dark) |
| `--ik-btn-c` | button colour 3 (dark) |
| `--ik-btn-d` | button colour 4 (light) |
| `--ik-btn-e` | button colour 5 (light) |
| `--ik-btn-f` | button colour 6 (light) |
| `--ik-btn-fg-on-dark` | text on dark buttons |
| `--ik-btn-fg-on-light` | text on light buttons |
| `--ik-btn-edge` | button outline |

Slots: banner picture, title and subtitle; inside and outside link lists; intro paragraph; album and track list (TRACKS in script.js); the 150 wall tiles (and three label tiles); footer buttons; last-updated date; chat link and credits.

## Behaviour
Nothing makes sound until a track or the play button is pressed; five short synthesized loops play in the skinned player window, which opens in place from "open the player page" or any track. It pauses if the tab is hidden. The wall is pure CSS (spans and animations). Nothing is stored. Reduced motion freezes the wall and the equaliser.

## Accessibility
Tracks and player controls are real buttons with focus rings; the wall tiles are decorative and hidden from screen readers (the three label tiles are real links); text contrast is at least 4.5:1; no tile flashes faster than once a second.

## Remix ideas
- A night-mode wall in black and neon with only twenty larger tiles.
- Replace the diary labels with recipe, garden and fishing log categories.
- Make the wall a photo contact sheet with film-strip borders.
