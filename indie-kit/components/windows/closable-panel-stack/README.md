# Closable panel stack
Five small bevelled panels (mood, button, updates, gallery, stats) with x buttons that close them, and a tray to bring them back.

## What it is
A personal-page dashboard built from little operating-system windows. Each panel has a purple-to-pink title bar and an x. Close one and it vanishes and a restore chip appears in the tray at the bottom; click the chip and it pops back. The mood panel really changes, and the stats are bars drawn with CSS.

## Seen on
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - sections titled MOOD, BUTTON, UPDATES, GALLERY and STATS whose headers carry an x like closable windows. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-closable-panel-stack` - root and tokens
- `__grid` - the panel layout (collapses to one column on phones)
- `__panel` with `--mood`, `--button`, `--updates`, `--gallery`, `--stats`
- `__bar`, `__name`, `__x` - title bar and close button
- `__content` - the inset screen
- `__tray`, `__traylist`, `__restore` - where closed panels wait

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-light`, `--ik-shade`, `--ik-edge` | the bevel |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-ink`, `--ik-screen` | text and inner background |
| `--ik-pop-time` | pop-in animation |

Slots: the panel names (`data-ik-panel`) and their content; add a panel by copying a `section` and giving it a unique name.

## Behaviour
Closing hides the panel and adds a restore chip. Which panels are closed is remembered in `localStorage` under `ik:closable-panel-stack`. Mood chips change the face and word. Reduced motion removes the pop-in.

## Accessibility
Every control is a native button with a descriptive label. Focus moves to the new restore chip when you close a panel and back to the panel when you restore it. Text and bevels keep strong contrast.

## Remix ideas
- A pastel Mac-style skin with a close dot on the left.
- A dark terminal dashboard with `[x]` markers.
- Let panels be dragged and stacked like real windows.
