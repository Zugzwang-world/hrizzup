# Table-era world dashboard
Late-90s table-style home page with icon nav grid, MIDI player, clocks, a live world-data window, guestbook, egg pet and a button wall.

## What it is
A homepage built the way people did in 1999: one centred cream page on a starfield, bevelled grey buttons, blue links and a scrolling news box. The twist is a "world data window" of live-ish widgets. All text is invented ("Walter's World Window").

## Seen on
[displayman.neocities.org](https://displayman.neocities.org): borrows its structure and mood (centred single column, table-era nav grid, construction strip, widget-heavy dashboard, button wall at the end). Original rebuild.

## Anatomy
1. `__banner` and `__welcome` - title strip and greeting
2. `__construction` - hazard strip (under-construction-banner)
3. `__nav` - table of icon buttons plus anchor bar (navbar-button-row)
4. `__news` - scrolling headline box (marquee-vertical-news)
5. `__music` - play, pause, stop, next (player-mini-bar)
6. `__badges` - best-viewed badges (badge-best-viewed)
7. `__clocks` - analog clock and countdowns (clock-analog)
8. `__world` - station map, solar number, swirl, moon, reservoir (live-data-dashboard)
9. `__guest` - sign and view guestbook (guestbook-classic)
10. `__pet` - egg to hatch (virtual-pet)
11. `__cams` - webcam image links (webcam-frame)
12. `__counters` - LCD counter and flag counts (hit-counter-led), cursor picker (cursor-custom-set)
13. `__buttons` - button wall (button-wall-88x31)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | paper colour |
| `--ik-text` | text |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-accent` | red highlights |
| `--ik-banner-a`, `--ik-banner-b` | banner gradient |
| `--ik-rule` | headings and rules |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: all text; song list (`SONGS`) in script.js.

## Behaviour
Clocks, countdowns, the station position (a made-up orbit) and the moon phase are computed in the browser; nothing is fetched. Hits and guestbook entries are kept in `localStorage` (`ik:table-era-dashboard:*`). Music is synthesised with WebAudio only after Play, and stops when the tab is hidden. With reduced motion the ticker is a plain scrollable list and the second hand is hidden.

## Accessibility
Real tables only for the nav grid (marked presentational), labelled inputs, aria-live for the pet and the song, visible focus.

## Remix ideas
- Pastel fan-page: pink tiles, bubble fonts, heart counters.
- Terminal bulletin board: green on black, ASCII dividers.
- Science lab homepage: graph paper background, real-looking instrument panels.
