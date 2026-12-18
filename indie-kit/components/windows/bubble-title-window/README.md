# Bubble-title windows
Soft pink windows whose title bars carry a bubble icon, a heading and dash, box and x controls that really minimise, enlarge and close.

## What it is
Three kawaii page panels dressed as windows. Each title bar has a glassy bubble, a handwritten heading and the three classic glyph buttons. The dash folds the window, the box makes it span the whole row, and the x sends it to a dock as a pill you can click to bring it back. One window holds a "pop a bubble" note box.

## Seen on
- [lazer-bunny.neocities.org](https://lazer-bunny.neocities.org/) - panels with a bubble icon, heading and dash, box and x glyph controls. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-bubble-title-window` - root and tokens
- `__grid`, `__win` (`--about`, `--likes`, `--note`, `--big`) - the windows
- `__bar`, `__bubble`, `__heading`, `__ctl`, `__btn` (`--x`) - title bar
- `__box` - window content
- `__form`, `__input`, `__pop`, `__says` - the bubble note
- `__dock`, `__chip` - closed windows

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-bar-a`, `--ik-bar-b` | title bar gradient |
| `--ik-box`, `--ik-ink` | content colours |
| `--ik-line` | outlines and hard shadows |
| `--ik-bubble` | bubble icon and dock pills |
| `--ik-rise-time` | pop-in speed |

Slots: window names, bodies and the note prompt. Copy a `section` with the three buttons to add a window.

## Behaviour
Dash toggles the body; box toggles a full-width size; x hides the window and adds a reopen pill. Popped notes show in the note window until reload. Nothing is stored. Reduced motion drops the animations.

## Accessibility
Real buttons with clear labels and state attributes; reopen pills receive focus; the note result is a polite status line.

## Remix ideas
- A blue ocean skin with fish-eye bubble icons.
- A goth version with black bars and bat-wing controls.
- Make the windows draggable and stack them by click order.
