# Splash: warning switches
A gentle entrance where content warnings are real switches the visitor sets before coming in.

## What it is
Instead of a wall of warnings, each one is a switch with a friendly sentence: calm the flashing, allow music, acknowledge a local note. Pressing "come in" saves the choices and offers the way in.

## Seen on
- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/): an entrance with content warnings before the visitor chooses a way in. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-warning-switches` - root card
- `__title`, `__intro` - heading and sentence
- `__rows` / `__row` - one per warning: `__box` (hidden checkbox), `__label`, `__track` (the switch), `__text`
- `__go` - the entry button
- `__status` - result line with the way-in link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-accent`, `--ik-on`, `--ik-off` | button, switch on, switch off |
| `--ik-warm` | focus ring |
| `--ik-border` | outlines |
| `--ik-font` | font |
| `--ik-flip-time` | flip speed |

Slots: the heading, each warning's name and sentence (keep `data-ik-key` unique), button text.

## Behaviour
On "come in" the script stores the switch states as JSON in `localStorage` under `ik:splash-warning-switches`, restores them on the next visit, and writes a summary with a link into the status line. Your real site reads the same key to decide whether to calm animations or start music. Reduced motion removes the flip.

## Accessibility
Native checkboxes, labelled, with a visible focus ring on the switch row; status is `role="status"`. Contrast above 4.5:1.

## Remix ideas
- A midnight version with glowing toggles for a gothic diary.
- Add a "text size" slider row beside the switches.
- Turn the button into a wooden gate that swings open.
