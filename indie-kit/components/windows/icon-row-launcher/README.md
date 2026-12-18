# Icon row launcher
A row of six pixel desktop icons (home, an .exe, directory, connect, help, a pet) that open small windows on a desktop with a taskbar.

## What it is
A homepage menu disguised as a tiny desktop. Icons sit in a row across a teal checker desktop; select one, open it, and a bevelled window appears with its content while the taskbar shows its name and a clock.

## Seen on
- [ohmi.art](https://ohmi.art/) - a row of old-Windows-style icons: home, an .exe, a directory, connect, a question mark and a pet. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-icon-row-launcher` - root and tokens
- `__desk`, `__icons`, `__icon`, `__art`, `__label` - the desktop and its icons (inline SVG art)
- `__win`, `__bar`, `__wintitle`, `__close`, `__winbody` - the window
- `__vault`, `__field`, `__row`, `__btn` - the little programs inside windows (password lock, pet buttons)
- `__tip` - hint line
- `__taskbar`, `__start` (button, opens the first icon), `__task`, `__clock` - the taskbar
- `template[data-ik-tpl]` - the content for each icon

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-desk`, `--ik-desk-2` | desktop colours |
| `--ik-face`, `--ik-hi`, `--ik-lo`, `--ik-edge` | bevels |
| `--ik-title`, `--ik-select` | title bar and selected label |
| `--ik-ink` | text |

Slots: the vault password in `data-ik-password` on the root (default `biscuit`; a toy lock, not security), the pet's mood lines in `MOODS` in `script.js`. Add an icon by copying a list item, giving the button a `data-ik-open` name and adding a matching `template data-ik-tpl`.

## Behaviour
First click selects an icon, a second click, double-click or Enter opens its window. Escape or the x closes it and returns focus to the icon. Start opens the first icon. Inside the windows, Vault.exe checks a typed password and reports LOCKED, WRONG or UNLOCKED; Blobby's two buttons cycle through mood lines. The taskbar clock updates every twenty seconds. Nothing is stored. Reduced motion removes the pop-in.

## Accessibility
Every icon is a button with a text label and `aria-pressed` / `aria-expanded`. The window is a labelled dialog. Focus rings are visible dotted outlines.

## Remix ideas
- A pastel handheld-console home screen with rounded app tiles.
- A dark file-manager skin with list icons.
- Let icons be dragged around the desktop and remember where you put them.
