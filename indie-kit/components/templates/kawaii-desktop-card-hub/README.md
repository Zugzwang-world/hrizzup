# Kawaii desktop card hub
A pastel home page that behaves like a tiny desktop: drag the cards, switch themes, open a Start menu.

## What it is
A starter home page for a soft, maximal personal hub: ten-link nav, then a desk of cards (welcome, themes with a poll, music player, virtual pet, moon, changelog, to-do, blog list, guestbook) plus a sticky taskbar with a Start menu. All names and copy are invented.

## Seen on
[nenrikido.neocities.org](https://nenrikido.neocities.org) - borrows the OS-desktop idea: header-draggable cards, a Start panel with system info, one-tap emoji themes and a long changelog. Original rebuild; no text or art from the site.

## Anatomy
1. `__top` - logo and tagline
2. `__nav` - ten links (`navbar-button-row`)
3. `__welcome` - intro card (`window-draggable`)
4. `__themes` - five emoji theme buttons and a theme poll (`theme-switcher`, `poll-vote-widget`)
5. `__player` - play, next, volume, playlist (`player-playlist`)
6. `__pet` - Aurelia the blob (`virtual-pet`)
7. `__moon` - today's moon (`moon-phase`)
8. `__updates` - reverse-chronological log (`changelog-update-log`)
9. `__todo` - struck and open items with NEW badges (`todo-list`)
10. `__blog` - three recent posts (`blog-post-list`)
11. `__guest` - local guestbook (`guestbook-classic`)
12. `__start` and `__taskbar` - Start panel with system info (`start-menu`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card colours |
| `--ik-accent`, `--ik-accent-2` | title bars, buttons, badges |
| `--ik-text`, `--ik-border`, `--ik-bar-text` | text, outlines and hard shadows, text on bars |
| `--ik-font-head`, `--ik-font-body` | fonts |

Themes are `.ik-kawaii-desktop-card-hub[data-theme="..."]` rules that only change those tokens: add a sixth by adding a rule, a button and an entry in the `themes` array.

## Behaviour
The script stores the theme, poll votes and guestbook (last 8) in `localStorage` under `ik:kawaii-desktop-card-hub`. Cards drag by their title bar (pointer) or move with arrow keys (Shift for bigger steps, Home to reset). The player synthesises three short loops with WebAudio only after Play and pauses when the tab is hidden. The pet's hunger rises every 6 seconds. Reduced motion stops the pet bob and the NEW badge blink.

## Accessibility
Drag handles are focusable with keyboard movement; theme buttons are labelled toggles; the Start panel closes with Escape; live regions announce poll and theme changes.

## Remix ideas
- A grey-blue "workstation" skin: square corners, no hard shadows.
- A single-column phone shell where the cards are collapsed accordions.
- A shrine hub: replace the pet and moon cards with a fan shrine and a link wall.
