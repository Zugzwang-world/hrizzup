# Save file import/export panel
A grey memory-unit console with Import file, Export file, Select and Delete keys, a save-string box and a saved URL list textarea.

## What it is
A back-up panel for a list the visitor keeps on your site, such as bookmarks or a link pocket. It moves the list in and out as a file, as a pasteable save string, or by editing it directly, and remembers it in the browser. Nothing is sent anywhere.

## Seen on
Inspired by [neocities.corru.observer](https://neocities.corru.observer/), which has import, export, select and delete buttons, a string import and a URL list with Save. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-save-file-import-export-panel` - root; `data-ik-max` caps the list length, `data-ik-dirty` shows unsaved edits
- `__head` - title strip with the unsaved `__led`
- `__keys` and `__key` - Import file, Export file, Select, Delete (`__key--danger`)
- `__string` - `__input` plus Load and Make buttons for a save string
- `__list` - `__area` (the URL textarea), `__save`, `__count`
- `__lcd` - the status line

## Customise
| Token | Controls |
|---|---|
| `--ik-plastic`, `--ik-plastic-light`, `--ik-plastic-dark` | body and bevels |
| `--ik-lcd-bg`, `--ik-lcd-ink` | LCD and textarea colours |
| `--ik-accent`, `--ik-accent-ink` | Save and armed Delete |
| `--ik-led-on` | unsaved light |
| `--ik-font`, `--ik-mono` | label and LCD fonts |

Slots: the title, the starting list, and `data-ik-max` (default 200).

## Behaviour
Export downloads `link-pocket.json`. Import reads a `.json` (our format or a bare array) or a `.txt` with one address per line, up to 200 KB, and either replaces the list or merges into it. "Make" turns the list into a base64 string; "Load" reads one back. Lines are trimmed, de-duplicated and cut at 120 characters. Delete needs a second press within four seconds. Save stores the list in `localStorage` under `ik:save-file-import-export-panel`. Reduced motion removes the LCD blip.

## Accessibility
Real buttons, labels and a textarea; the LCD is a polite live region. The unsaved light is a bonus: every change of state is also written out in the LCD line, so nothing relies on colour alone.

## Remix ideas
- A hand-drawn notebook page with a rubber-stamp Save button.
- A green-phosphor terminal skin with commands instead of keys.
- Use it to back up a guestbook draft, a playlist or a shrine's offerings list.
