# Parchment lore wiki front page
A worldbuilding wiki front page on parchment: where-to-start steps, random buttons, character of the week, log tabs and sprite corner.

## What it is
A starter home page for a lore or worldbuilding wiki. It greets newcomers with three numbered doors, offers "random character" and "random world" buttons, features a character each week and keeps a tabbed changelog and to-do list. The demo is the invented Emberwick Archive.

## Seen on
- [numbersstory.com](https://numbersstory.com): borrows the structure and mood of a lore wiki front page that steers new visitors, with random-page buttons and a featured character. Everything here (name, text, art) is original.

## Anatomy
Sections in page order, each with the kit pattern it corresponds to:
- `.ik-parchment-lore-wiki__banner` - crest and site title (no pattern; plain header)
- `.ik-parchment-lore-wiki__nav` - five-link bar with the current page marked (`navbar-button-row`)
- `.ik-parchment-lore-wiki__start` - "Where to Start?" numbered steps (`where-to-start-guide`)
- `.ik-parchment-lore-wiki__explore` - `__random` buttons (`random-page-button`) and `__shelf` (`collection-shelf`)
- `.ik-parchment-lore-wiki__directory` - character and tidbits directories (`character-oc-sheet`)
- `.ik-parchment-lore-wiki__featured` - character of the week with previous/next (`character-of-the-week`)
- `.ik-parchment-lore-wiki__updates` - Updates and To-Do tabs (`changelog-update-log`)
- `.ik-parchment-lore-wiki__sprites` - critters darting across a strip (`sprite-animation-viewer`)
- `.ik-parchment-lore-wiki__footer` - credits and contact

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and panel colours |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2`, `--ik-gold` | banner and buttons, headings, rules |
| `--ik-border` | panel borders |
| `--ik-heading-font`, `--ik-body-font` | font stacks |
| `--ik-speed` | how long a sprite takes to cross the strip |

Slots: the random pools live in `data-ik-characters` and `data-ik-worlds` on the root, as `Name::note|Name::note`. Edit the steps, directories, log entries and portraits directly in the markup.

## Behaviour
The script picks a random entry (never the same one twice in a row) and writes it into the live result line, switches the featured character with the arrows (remembered in `localStorage` under `ik:parchment-lore-wiki:week`), swaps the Updates and To-Do tabs, and pauses the sprites. With reduced motion the sprites stand still and start paused.

## Accessibility
Tabs are real buttons with `aria-selected`; the random result is a polite live region; portraits carry text alternatives; focus rings are thick and visible. Text sits at high contrast on parchment.

## Remix ideas
- A night-sky observatory skin: navy page, silver rules and a telescope crest.
- A sci-fi codex with terminal-green panels and a rotating "system of the week".
- A cosy recipe-and-folklore wiki with a gingham page and a "dish of the week".
