# Tabs panel
An accessible tabbed dialog in a chunky retro control-panel look, with full arrow-key support.

## What it is
A "System Settings" window for an invented computer, with four tabs (General, Display, Sounds, About). Only one panel shows at a time and the active tab sits proudly in front of the others.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frammyjammy.com](https://frammyjammy.com/) - Info box with four tabs (news, videos, profile, contact) that show a loading placeholder before content.

## Anatomy
- `.ik-tabs-panel` - root, token holder, `data-ik-start` picks the first tab
- `__bar`, `__brand` - the title bar
- `__tablist` and `__tab` - the tab row; each tab is a button with `role="tab"`
- `__panel` - one content panel per tab (`role="tabpanel"`)
- `__group`, `__meter` - a grooved group box with a disk-space bar on the General tab
- `__buttons`, `__status`, `__btn` - status line plus working OK (reports a save) and Cancel (returns to the start tab)

## Customise
| Token | Controls |
|---|---|
| `--ik-face` | window and tab face |
| `--ik-light`, `--ik-shadow`, `--ik-dark` | the bevel edges |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-text` | text colour |
| `--ik-focus` | keyboard focus outline |
| `--ik-font` | font |

Slots: tab labels, panel contents, brand line, `data-ik-start` (0-based tab number).

## Behaviour
Click a tab or use Left/Right (also Up/Down), Home and End. The selected tab has `tabindex="0"`, the rest `-1`, so Tab key presses move into the panel next. OK writes a cheerful message into the status line; Cancel jumps back to the start tab and says so. Nothing is stored and nothing animates.

## Accessibility
Follows the standard tabs pattern: `tablist`, `tab`, `tabpanel`, `aria-selected`, `aria-controls` and `aria-labelledby`, roving tabindex. Focus shows a dotted outline. The status line is `role="status"`, so OK and Cancel are announced.

## Remix ideas
- Manila folder tabs with a coffee ring for a spy dossier.
- Neon pill tabs on a dark gradient for a cyber profile.
- Vertical tabs down the left side like a settings sidebar.
