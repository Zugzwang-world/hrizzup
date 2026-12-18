# Y2K desktop hub
Dense Y2K home page of beveled OS-style boxes: icon rows, bio, webcam, shoutbox, player, button wall, trophies and a taskbar footer.

## What it is
A cluttered, friendly personal hub that feels like a desktop: every section is a beveled window with a gradient title bar. All content is invented ("neon dumpling .zone").

## Seen on
[lilithpup.dev](https://lilithpup.dev): borrows the structure and mood (header over icon rows, a many-box area beside a main column, an achievements window, a taskbar footer). Original rebuild; nothing copied.

## Anatomy
1. `__header` - logo, avatar, welcome line
2. `__icons` - icon button row (icon-button-nav)
3. `__bio`, `__contact`, `__webcam`, `__chat` - side boxes
4. `__directory` - categorised link list (link-directory-categorized)
5. `__construction` - warning strip (under-construction-banner)
6. `__updates` - dated log (changelog-update-log)
7. `__stream` - muted looping fish tank (livestream-embed-box)
8. `__player` - playlist with play, next, volume (player-playlist)
9. `__webring` - prev, random, next (webring-nav-bar)
10. `__embed` - button with copyable code (link-back-button-code)
11. `__wall` - 88x31 style buttons (button-wall-88x31)
12. `__trophies` - achievements window with hall of fame (achievement-badges)
13. `__taskbar` - Start button, menu, clock (taskbar-start-nav)

## Customise
| Token | Controls |
|---|---|
| `--ik-desktop` | backdrop colour |
| `--ik-surface` | window face |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | pink and teal accents |
| `--ik-border` | dark bevel edge |
| `--ik-bar-from`, `--ik-bar-to` | title bar gradient |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: logo, bio text, links, tune list (`TUNES` in script.js), button wall.

## Behaviour
Trophies unlock as you use things (shout, play, open Start, freeze the fish, copy the code) and are remembered in `localStorage` (`ik:y2k-desktop-hub:*`). The player synthesises three short tunes with WebAudio only after Play and pauses when the tab is hidden. Reduced motion stops the fish, bubbles and stripes.

## Accessibility
Native buttons, links and form fields with visible focus. The trophies window is a dialog that closes with Escape or its X. Start menu closes on Escape or outside click.

## Remix ideas
- Pastel candy OS: pink and mint windows with rounded bevels.
- Terminal green: black windows, amber text, taskbar as a status bar.
- Gothic desk: dark purple desktop, silver-and-bone windows, bat icons.
