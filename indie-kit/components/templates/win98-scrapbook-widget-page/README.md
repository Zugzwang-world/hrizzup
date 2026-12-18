# Win98 scrapbook widget page
A very long, grey-bevel personal home page packed with small working widgets, games and a drawing pad.

## What it is
A starter home page for a maximal "attic" site: a title-bar header, five link boxes, a warning notice, then a two-column masonry of widgets that pack snugly whatever their height (radio, currently, local time, poll, webring dialog, cow names, pocket bin, mine-sweeping game, drawing pad with a doodle wall), a link-back button area, desktop icons and a footer. Everything is invented; replace the copy with your own.

## Seen on
[howsoonisnow.org](https://howsoonisnow.org) - borrows the long scrolling scrapbook of desktop-style boxes, the five-section nav, the notice box, the widget pile and the visitor doodle wall. Original rebuild: no text, names or art come from the site.

## Anatomy
1. `__header` / `__banner` - title bar and site name (pattern `sidebar-link-boxes` frame)
2. `__nav` - five sectioned link boxes with sub-links (`sidebar-link-boxes`)
3. `__intro` - welcome text
4. `__notice` - "Before you proceed" box with spider (`notice-warning-boxes`)
5. `__player` - radio with refresh and timer (`player-mini-bar`)
6. `__currently` - watching, playing, eating (`currently-widget`)
7. `__time-widget` - local time, weather, moon (`my-local-time`)
8. `__poll` - vote and results (`poll-vote-widget`)
9. `__webring` - Previous, Random, Next dialog (`webring-nav-bar`)
10. `__cow` - name generator and talking-cow box (`cow-name-generator`)
11. `__trash` - pockets and bin (`trash-can-widget`)
12. `__mines` - playable game (`minesweeper-lite`)
13. `__draw` - drawing pad (`drawing-pad`)
14. `__doodles` - visitor wall (`guest-doodle-wall`)
15. `__buttons` - 88x31 buttons and copyable code (`link-back-button-code`)
16. `__desktop` - icon grid (`desktop-icons-grid`)
17. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-surface`, `--ik-paper` | window grey and paper panels |
| `--ik-accent`, `--ik-accent-2` | title bars, and the hot accent |
| `--ik-border`, `--ik-hi`, `--ik-shade` | the bevel edges |
| `--ik-text` | text colour |
| `--ik-font-head`, `--ik-font-body`, `--ik-mono` | the three font stacks |

Slots: site name and tagline, nav boxes, intro text, notice bullets, track list, currently lists, poll options, webring names, cow word lists and pocket items (all in `script.js` arrays).

## Behaviour
The script runs the radio timer, loads the "currently" lines, works out local time and moon phase, stores the poll counts, visit count and your last four doodles in `localStorage` under keys starting `ik:win98-scrapbook-widget-page`, plays the mines game (first click is safe), and drives the canvas (pen, eraser, fill, size, colours, undo, clear, submit, download). Reduced motion stops the CSS animation; the radio timer pauses when the tab is hidden.

## Accessibility
Every widget is a real button or form control with a label; results are in live regions; the game offers a flag-mode button so no right-click is needed. The canvas is a pointer-only extra and says so in its label.

## Remix ideas
- A pastel diary version: swap the greys for cream and pink, keep the boxes.
- A night-mode terminal attic: green on black with the same widgets.
- Strip it to six widgets and a single column for a calm "now" page.
