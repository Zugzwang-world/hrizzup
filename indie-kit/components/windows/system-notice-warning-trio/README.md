# System notice with three warnings
A machine-room "SYSTEM NOTICE" with three warning-triangle items that must be ticked before continuing.

## What it is
A courtesy block for sites that need to say a few things up front: the site is still being built, some pages flicker, and what is stored in the browser. Each item has its own triangle sign and an "Understood" tick; the ACCEPT button unlocks once all three are ticked. The photosensitivity row has a working calm-mode switch that stops the page's moving bits.

## Seen on
- [ichomancer.com](https://ichomancer.com/) - a "system notice" warning block with warning symbols for live testing, photosensitivity and cookies. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-system-notice-warning-trio` - root alertdialog (`.is-calm` when calm mode is on)
- `__titlebar`, `__chip`, `__title`, `__serial`
- `__body`, `__lede`, `__list`, `__item` (`--build`, `--flash`, `--cookie`), `__sign`, `__text`, `__ack`, `__calm`, `__strobe`
- `__foot`, `__status`, `__go`
- `__done`, `__done-text`, `__again` - the dismissed state

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-panel` | dialog and row backgrounds |
| `--ik-ink` | text |
| `--ik-amber`, `--ik-amber-dark` | warning colour and its shadow |
| `--ik-line`, `--ik-ok` | borders and the "read" state |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-pulse-time` | sign pulse speed |

Slots: add or remove `__item` rows; the button unlocks when every `data-ik-role="ack"` box is ticked.

## Behaviour
Ticking updates the counter and unlocks ACCEPT. Calm mode toggles `.is-calm`, which stops the moving stripe and the sign pulse; it starts ticked when the visitor prefers reduced motion. ACCEPT stores `read` under `ik:system-notice-warning-trio` and shows a done panel with a way back.

## Accessibility
`role="alertdialog"` with a label and description, native checkboxes and button, live status text, nothing flashes (the pulse is a slow scale and stops in calm mode or with reduced motion).

## Remix ideas
- A blue-screen look with white monospace text.
- A pastel "gentle heads-up" card with heart icons.
- A lab-warning poster with a hazard-tape border.
