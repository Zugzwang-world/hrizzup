# Nostalgia portal link stack
A dense, playful y2k home page: a banner, lots of headed link lists and little toys.

## What it is
A starter for a big "library of stuff" site: banner navigation, a joke notice, random game and video pickers with exclude boxes, categorised link lists with thumbnails, a prize machine, copy-the-code badges, an LED visitor counter, an update log that loads, a to-do table and a language menu.

## Seen on
[jamesland.org](https://jamesland.org) - borrows the long stack of headed link sections under a banner, the random pickers and prize machine. Everything here is original.

## Anatomy
1. `__banner` + `__nav` - header and button nav
2. `__y2k` - joke notice (`y2k-countdown-notice`)
3. `__pickers` - random pickers (`random-page-button`)
4. `__directory` - categorised links (`link-directory-categorized`)
5. `__prize` - capsule machine (`gacha-capsule-machine`)
6. `__badges` - copyable badges (`link-back-button-code`)
7. `__counter` - LED counter (`hit-counter-led`)
8. `__updates` - log and to-do table (`changelog-update-log`)
9. `__footer` - language menu (`select-jump-menu`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | highlights |
| `--ik-border` | heading bars and outlines |
| `--ik-banner` | banner trim and title |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the GAMES, VIDEOS and PRIZES lists in `script.js`, and the `data-code` of each badge.

## Behaviour
Pickers shuffle then settle (or jump straight with "skip the shuffle animation"). The knob drops a capsule and shows a prize; the clunk sound plays only if ticked. Badges copy their code with the clipboard, or show it to copy by hand. The update log "loads" for two seconds, then appears.

## Accessibility
Everything is a real control with focus outlines; results sit in live regions; reduced motion removes the shuffle-free animations (capsule, bouncing balls, lamp) and loads the log at once.

## Remix ideas
- A calm library-card version in cream with serif type.
- A space-station portal with starfield and neon.
- A recipe-site version: random dinner button, prize machine becomes "surprise snack".
