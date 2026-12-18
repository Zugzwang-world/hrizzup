# Game diary with radio bar
A cosy late-90s game diary home page built from boxes and tables.

## What it is
A starter home page for a game or media diary: logo with a working radio, star-divided navigation, a flip-through featured game, a changelog with struck-out finished items, a to-do list, a year-paged review table log, a button wall and a webring strip.

## Seen on
[gamera.neocities.org](https://gamera.neocities.org) - borrows the table-built single column, the header radio bar and the year-paged review log. All content, art and code here are original.

## Anatomy
1. `__header` + `__radio` - logo and radio bar (`player-radio-tuner`)
2. `__nav` - text nav with star dividers (`divider-stars-sparkle`)
3. `__buttons` - button row (`button-wall-88x31`)
4. `__featured` - carousel (`featured-item-carousel`)
5. `__updates` - dated log (`changelog-update-log`)
6. `__todo` - star to-do (`todo-list`)
7. `__log-section` - review tables with year pager (`media-log-table`)
8. `__wall` - button wall (`button-wall-88x31`)
9. `__webring` - ring strip (`webring-badge-widget`)
10. `__footer` - find me

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-2` | highlights and links |
| `--ik-border`, `--ik-heading-bg` | outlines and heading bars |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the GAMES and REVIEWS arrays at the top of `script.js`, and all text in the HTML.

## Behaviour
Play starts a short synthesized loop (nothing loads until you press it) and flips OFFLINE to LIVE; it stops when the tab is hidden. To use a real stream, replace the WebAudio part with an `<audio>` element and call its `play()` and `pause()`. Arrows flip the featured game; year buttons swap review tables.

## Accessibility
Buttons and links are keyboard-operable with visible focus; the pager marks the current year with `aria-current`. The lamp pulse is slow and stops under reduced motion.

## Remix ideas
- Swap the purple for a cassette-tape orange and brown.
- Turn the review tables into a film or book log.
- Make the radio a tiny podcast player with episode numbers.
