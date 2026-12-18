# Dusk handheld fan column
A long, melancholy single-column fan homepage: music bar, link wall, shoutbox and a handheld video player.

## What it is
A starter home page for a hobby or fan room. One narrow column of titled boxes in dusk blues and dusty rose, closing on a handheld console that cycles through video slides. All names, text and art are invented; swap in your own fandom.

## Seen on
[monsieurdoll.neocities.org](https://monsieurdoll.neocities.org) - its long single-column order (player bar, banner, title, list nav, changelog, welcome, button wall, handheld video section) and its sad, loving fan-room mood.

## Anatomy
Root: `.ik-dusk-handheld-fan-column`. Sections in page order, with the kit pattern each one corresponds to:
- `__player` - three-control music bar with time display, track name and volume (pattern: `player-mini-bar`)
- `__banner` - painted rainy skyline with the site title (pattern: `banner`)
- `__nav` - vertical list of seven rooms, each with a little animated pixel icon (pattern: `icon-button-nav`)
- `__changelog` - dated update list (pattern: `changelog-update-log`)
- `__welcome` - who the keeper is and what the room is for (pattern: `welcome`)
- `__linkme` - 88x31 and 32x32 buttons plus a copyable embed code (pattern: `link-back-button-code`)
- `__wall` - thirty invented neighbour 88x31 buttons (pattern: `button-wall-88x31`)
- `__cliques` - twelve 50x50 fanlisting and ring tiles (pattern: `cliques-fanlistings`)
- `__chat` - a shoutbox that remembers on this device (pattern: `chatbox-shoutbox`)
- `__console` - handheld console with nine video slides, L/R and d-pad navigation (pattern: `tv-crt-video-frame`)
- `__footer` - credits and fan-room disclaimer (pattern: `footer`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page column background |
| `--ik-surface` | box background |
| `--ik-surface-2` | raised parts (player, buttons) |
| `--ik-text` | body text |
| `--ik-muted` | quiet text |
| `--ik-accent` | links and highlights (dusty rose) |
| `--ik-accent-2` | headings (sea green) |
| `--ik-border` | box borders and bevels |
| `--ik-focus` | keyboard focus ring |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-btn-font` | font on the little buttons |
| `--ik-btn-a` | button wall colour 1 (dark) |
| `--ik-btn-b` | button wall colour 2 (dark) |
| `--ik-btn-c` | button wall colour 3 (dark) |
| `--ik-btn-d` | button wall colour 4 (light) |
| `--ik-btn-e` | button wall colour 5 (light) |
| `--ik-btn-f` | button wall colour 6 (light) |
| `--ik-btn-fg-on-dark` | text on dark buttons |
| `--ik-btn-fg-on-light` | text on light buttons |
| `--ik-btn-edge` | button outline |
| `--ik-screen-bg` | handheld screen background |

Slots: site title and tagline; seven nav rooms; changelog entries; welcome text; the link-me code; 30 neighbour buttons; 12 fanlisting tiles; shoutbox seed messages; nine video slides (title, source); track list in script.js.

## Behaviour
Nothing makes sound until you press play; then a short synthesized loop plays (three tracks, volume, prev/next) and pauses if the tab is hidden. The link-me code copies to the clipboard. Shoutbox messages are kept in `localStorage` under `ik:dusk-handheld-fan-column:shouts`. The handheld changes slide from its buttons or the arrow keys, and has a pause-picture switch. Reduced motion stops the rain, drifting clouds, bobbing icons and lamp flicker and starts the screen paused.

## Accessibility
Every control is a real button or input with a visible focus ring; the handheld takes left/right arrow keys when focused; pixel icons are decorative; the shoutbox list is a polite live region; text keeps at least 4.5:1 contrast; nothing flashes.

## Remix ideas
- Swap the dusk palette for sun-bleached beige and brick red for a summer-rain version.
- Turn the handheld into a CRT television with a channel dial.
- Replace the fandom with a band, a plant journal or a train-spotting log; the structure stays.
