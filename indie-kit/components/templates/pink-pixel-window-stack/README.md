# Pink pixel window stack
A kawaii home page where every section is a closable pixel window.

## What it is
A starter home page for a sticker-and-pixel personal site. Each section sits in a mock window with minimise, restore and close buttons; closed windows go to a tray with a "reopen all" button. All art is drawn from tiny bitmaps in the script.

## Seen on
[lazer-bunny.neocities.org](https://lazer-bunny.neocities.org): borrows the single column of mock windows and the sticker-heavy pink mood. Every name, word and drawing here is original.

## Anatomy
- `__header` - hero window with mascot (kit pattern `window-win9x`)
- `__nav` - menu grouped under labels with heart dividers (`sidebar-link-boxes`)
- `__webrings` - four rings with prev/next arrows (`webring-nav-bar`)
- `__cliques` - grid of clique buttons (`cliques-fanlistings`)
- `__buttons` - badges in four sizes (`button-wall-88x31`)
- `__stickers` - pixel sticker sheet with hover names (`sticker-sheet`)
- `__awards` - shelf of award badges (`awards-shelf`)
- `__pet` - feedable pixel pet (`virtual-pet`)
- `__updates` - dated log with arrow bullets (`changelog-update-log`)
- `__tray` - closed windows and reopen button; `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and window colours |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-accent`, `--ik-accent-2` | pink and mint accents |
| `--ik-border` | outline and hard shadow |
| `--ik-bar` | title bar stripe |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: every window's text; add a sticker by adding an `li` with a `data-ik-sprite` key from the script.

## Behaviour
Buttons fold, restore or close windows. The pet loses a little tummy and joy every 20 seconds while the tab is visible. Nothing is stored.

## Accessibility
All controls are real buttons with labels; sticker names appear on focus too; the pet line is a polite status. Reduced motion stops the hop and sticker zoom.

## Remix ideas
- Lavender and mint "moon bakery" palette with rounder windows.
- Swap the stickers for a goth bat-and-skull sheet with black window bars.
- Make it a school-notebook page with taped paper windows.
