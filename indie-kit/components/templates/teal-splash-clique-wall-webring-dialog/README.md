# Teal splash with clique wall and webring dialog
A splash-page home template: notices, two doors, a badge wall and a webring dialog.

## What it is
A one-column splash page for a small personal site. Visitors read the notices, then choose ENTER (desktop) or MOBILE. Below sit forty captioned clique badges and a webring shown as a classic grey dialog box.

## Seen on
[qtbeans.neocities.org](https://qtbeans.neocities.org): borrows the structure and mood only (splash, notices, dual doors, badge wall, webring dialog). All names, text and art here are invented.

## Anatomy
1. `__header` - scrolling banner, title, tagline, mascot (kit pattern: splash-enter-page)
2. `__notices` - three warning boxes (notice-warning-boxes)
3. `__enter` - Enter and Mobile doors (splash-enter-page)
4. `__home` - hidden home panel revealed by the doors (splash-enter-page)
5. `__cliques` - 40 `__badge` links with hover captions (cliques-fanlistings)
6. `__webring` - `__dialog` with Previous, Random, Next, plus `__ringbar` (webring-nav-bar, window-win9x)
7. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface`, `--ik-text` | page and panel colours |
| `--ik-accent`, `--ik-accent-2`, `--ik-border` | buttons and outlines |
| `--ik-heading-font`, `--ik-body-font`, `--ik-mono` | fonts |
| `--ik-chrome`, `--ik-title-from`, `--ik-title-to` | dialog look |

Slots: banner text, notices, badge captions (`data-cap`), the ring list in `script.js`.

## Behaviour
Enter and Mobile reveal the home panel (Mobile narrows the page). Badges show their caption on hover or focus. The webring buttons cycle a list of invented member names. Nothing is stored. Reduced motion stops the banner and the moth.

## Accessibility
Real links and buttons, visible focus, live regions for captions and the ring, no flashing.

## Remix ideas
- A pastel version with lace borders around the notices.
- A dark gothic ring dialog with a green terminal title bar.
- Swap the badges for 88x31 buttons of your friends.
