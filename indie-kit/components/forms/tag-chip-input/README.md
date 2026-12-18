# Tag chip input
A blog-entry tag box where words turn into removable pills, with suggestions, duplicate warnings and a tag limit.

## What it is
The tags field under a journal post. Type a word and press Enter or comma and it becomes a coloured chip; click the small x, or press Backspace on an empty field, to remove one.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tag-chip-input` - root, `data-ik-max`
- `__label`, `__box` - label and the clickable field box
- `__chips` / `__chip` / `__x` - the pills and their remove buttons
- `__field` - the text input
- `__suggest` / `__option` - listbox of matching suggestions
- `__help` - live message; `__popular` and `__pop` - one-click tags

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-text` | text colour |
| `--ik-box-bg`, `--ik-box-edge` | input box |
| `--ik-chip-bg`, `--ik-chip-alt`, `--ik-chip-text` | chip colours |
| `--ik-focus`, `--ik-warn` | focus ring and warning colours |
| `--ik-chip-time` | pop-in time |

Slots: label, placeholder, help text, `SUGGESTIONS` and `START` in `script.js`, `data-ik-max`.

## Behaviour
Tags are lower-cased, trimmed and de-duplicated. A repeated tag shakes the existing chip. Tags persist in `localStorage` under `ik:tag-chip-input`. Leaving the field with text in it adds that text.

## Accessibility
Input is a combobox with `aria-controls`, `aria-activedescendant` and a listbox. Messages go to an `aria-live` region. Reduced motion disables pop and shake.

## Remix ideas
- Torn paper luggage labels instead of pills.
- Green terminal `[tag]` brackets with a blinking cursor.
- Sticker-sheet chips that tilt at random angles.
