# Terminal filesystem home
A quiet one-column home page written like a directory listing.

## What it is
A starter home page for a text-first personal site: a poetic entrance with a path-style subtitle, an ASCII title, navigation rows that read like folders, a row of 88x31 buttons, a dated changelog, a guestbook link, a visitor line and a no-script note.

## Seen on
[freckleskies.neocities.org](https://freckleskies.neocities.org/) - borrows the structure and mood: a path-style entrance, ASCII title, filesystem-style link rows and a long changelog. Everything here is original.

## Anatomy
1. `__splash` - entrance (kit pattern `splash-enter-page`)
2. `__banner` / `__ascii` - title (`ascii-art-banner`)
3. `__nav` - local folders, external, shortcuts rows (`sidebar-link-boxes`)
4. `__buttons` - five CSS buttons (`buttons-88x31-set`)
5. `__updates` - dated list, newest first (`changelog-update-log`)
6. `__guestbook` - outside guestbook link (`guestbook-classic`)
7. `__stats` - visitors and last update (`visitor-stats-box`)
8. `__noscript` - script note (`noscript-navbar-note`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-dim` | main and secondary text |
| `--ik-accent`, `--ik-link` | headings, current page, links |
| `--ik-border` | rules and outlines |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-blink` | cursor blink, 0.8s to 2s |

Slots: poem, path, banner text, link rows, changelog entries, `data-ik-visitors` and `data-ik-updated`.

## Behaviour
The `/home` button folds or unfolds the entrance. The script fills the visitor count (remembered in `localStorage` under `ik:terminal-filesystem-home`) and last-update date; without it the page shows `???` placeholders. Reduced motion stops the cursor blink.

## Accessibility
Landmarks, real links, `aria-current` on the current page, a labelled banner. No flashing.

## Remix ideas
- Amber-on-black monochrome monitor with a scanline glow.
- Paper-white "man page" look in a serif with the same structure.
- A pastel notebook version where folders become tabs.
