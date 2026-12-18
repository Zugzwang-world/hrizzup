# Explorer folders, exe profile and log home
A personal homepage staged as a file browser, with folders you can open and a profile that looks like a program window.

## What it is
A starter template in a grey bevelled window on a teal desktop. Sections are named like files (`readme.txt`, `updates.log`, `now_playing.mp3`, `kes_profile.exe`). Three folder icons open file listings, the profile has tabs, the log is green-on-black, and an LED counter and clock sit in the footer.

## Seen on
[ginder.neocities.org](https://ginder.neocities.org) - borrows its file-browser staging: folder icons, file-extension section labels, an EXE-style profile and a LOG-style updates block. This is an original rebuild; all names, text and art are invented.

## Anatomy
Sections in order, with the kit pattern each corresponds to:
- `__titlebar` and `__nav` - window frame and navigation (`file-explorer` chrome)
- `__folders` with `__icons` and `__listing` - `file-explorer`
- `__readme` - a text section with a file-extension label (`file-extension-section-labels`)
- `__log` - `changelog-update-log`
- `__profile` (title, menu bar, tabs, panels) - `properties-tabs-dialog`
- `__now` - `now-playing-card`
- `__footer` with `__counter` (LED) - `hit-counter-led`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | desktop colour |
| `--ik-surface` | window grey |
| `--ik-text` | text |
| `--ik-accent` | title bar and selection |
| `--ik-border`, `--ik-shadow` | bevel light and dark edges |
| `--ik-term-bg`, `--ik-term-ink` | log colours |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-mono` | fonts |

Slots: folder names and their file lists (the `FILES` object in `script.js`), the readme text, log lines, profile tab text, the track details.

## Behaviour
Clicking a folder selects it and lists its files. Tabs switch panels (arrow keys work). The counter adds one per visit and remembers the total in `localStorage` under `ik:explorer-folders-log-profile-home`; a real site would ask a server. The clock and the uptime tick once a second and pause when the tab is hidden. Nothing animates.

## Accessibility
Folder buttons use `aria-pressed`; the listing is an `aria-live` region; tabs follow the tablist pattern; the counter has a text label.

## Remix ideas
- A green-screen mainframe version with amber folders and a blinking prompt.
- A soft pastel "my first computer" skin with rounded window corners.
- Replace the folders with shelves in a library and the .log with a due-date stamp card.
