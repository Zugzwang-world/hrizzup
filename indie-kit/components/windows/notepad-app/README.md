# Notepad window
An editable notepad window on ruled paper with working menus, a status bar and text that is remembered between visits.

## What it is
A tiny text editor in a bevelled window, dressed as ruled stationery with a red margin line. File, Edit and Format menus really work; the status bar shows line, column and character count; what you type is saved in the browser.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-notepad-app` - root and tokens
- `__titlebar`, `__title`, `__ctrl` - the title bar and its decorative buttons
- `__menubar`, `__menu`, `__menu-btn`, `__drop` - menus and their drop-downs (items use `data-ik-act`)
- `__text` - the textarea
- `__status` with `__pos`, `__count`, `__saved` - the status bar

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | editor and interface fonts |
| `--ik-frame`, `--ik-frame-light`, `--ik-frame-dark` | window face and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-paper`, `--ik-rule`, `--ik-ink` | paper, lines and ink |

Slots: file name, the starting text inside the textarea, `data-ik-key` (storage key so several pads do not clash), `data-ik-wrap="false"` to start unwrapped.

## Behaviour
Typing saves to `localStorage` under `ik:notepad-app:<key>` after a short pause. "Save now" saves at once, "Restore demo text" brings back the original, "Insert time and date" stamps the cursor position. Word wrap and letter size are menu toggles. If storage is blocked the status bar says so. Nothing animates.

## Accessibility
Textarea has a hidden label; menu buttons expose `aria-expanded`; arrow keys move within an open menu and Escape closes it; the status bar is a polite live region.

## Remix ideas
- A green-screen terminal notepad with a blinking block cursor.
- A pastel diary page with a heart-shaped save button.
- A guest scribble pad that sends its text to a form instead of storage.
