# OS window with idle shop
A home page inside a retro desktop window with browser toolbar, system notice, music prompt, a working idle-clicker shop, achievements and button walls.

## What it is
A playful personal site that lives inside a fake desktop browser window. The centrepiece is a tiny idle game: glowing sea lanterns drift through a tank, you click them for glow, and spend glow in a five-card shop. All names are invented ("Lantern Cove").

## Seen on
[ichomancer.com](https://ichomancer.com): borrows the structure and mood (a column inside an OS-style window, a system notice, a music prompt, an idle shop with achievements, blinkie and button grids). Original rebuild.

## Anatomy
1. `__titlebar` and `__toolbar` - window chrome (browser-window-retro)
2. `__hero` - title and tagline
3. `__notice` - warning block (dialog-error-popup)
4. `__music-gate` - ENTER prompt (bgm-toggle-corner)
5. `__game` - `__tank` and `__shop` with five cards (clicker-idle)
6. `__trophies` - closable achievements (achievement-badges)
7. `__updates` - searchable log (changelog-update-log)
8. `__player` - hidden-visual player bar (player-mini-bar)
9. `__blinkies` - blinkie grid (blinkies-150x20-set)
10. `__buttons` - link buttons (button-wall-88x31)

## Customise
| Token | Controls |
|---|---|
| `--ik-desk` | desk colour behind the window |
| `--ik-chrome` | window frame colour |
| `--ik-page`, `--ik-surface` | page and card colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | glow and gold |
| `--ik-border` | outlines |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the notice lines, shop names, update entries; game numbers (`BASE`, `MAX`, `PRESTIGE_AT`) at the top of script.js.

## Behaviour
Lanterns spawn on a timer, drift up and vanish; clicking one adds glow. Helpers add glow every second. Prestige at 2000 glow resets upgrades for a permanent star bonus. Progress is saved in `localStorage` (`ik:os-window-idle-shop`). Back and forward step through the page's sections; search filters the updates. Music is synthesised and starts only after ENTER or play, and stops when the tab is hidden. Reduced motion turns off drifting and pulsing; lanterns stay put and fade out by timer.

## Accessibility
Every control is a native button or input with visible focus. Toasts use `role="status"`. The achievements panel closes with its button.

## Remix ideas
- Deep-space garden: lanterns become seeds, the tank a greenhouse.
- Cosy bakery desktop: warm cream chrome, buns to click, sugar as currency.
- Haunted terminal: dark green window, ghost wisps, souls as currency.
