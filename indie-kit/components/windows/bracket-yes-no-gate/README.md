# Bracket yes/no content gate
A plain monospace content-warning gate whose answers are bracketed text buttons: [ > yes ] and [ > no ].

## What it is
A calm warning panel shown before a site with sensitive imagery. "Yes" opens the site, "no" leaves a polite message.

## Seen on
[vulpecula.neocities.org](https://vulpecula.neocities.org/): a gate with bracketed yes and no choices. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-bracket-yes-no-gate` - root dialog and tokens
- `__rule` - text-drawn borders
- `__title`, `__text`, `__ask`
- `__choices` with `__btn--yes` and `__btn--no`
- `__reply` - live response line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | type |
| `--ik-bg`, `--ik-text`, `--ik-dim` | colours |
| `--ik-accent`, `--ik-warn` | yes and no highlights |
| `--ik-border` | frame |

Slots: title, warning, question, reply, `data-ik-remember="true"` to keep a yes in `localStorage` (`ik:bracket-yes-no-gate`).

## Behaviour
Yes hides the gate and reveals the page (in the demo, a stand-in room). No prints a message. Arrow keys move between the two buttons. Reduced motion stops the caret blink.

## Accessibility
Real buttons, dialog role with a label, visible highlight on focus, high contrast.

## Remix ideas
- A pastel version with heart brackets for a gentle content note.
- A green-phosphor boot prompt.
- A gate with an age and a topic checklist.
