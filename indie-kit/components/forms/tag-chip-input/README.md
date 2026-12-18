# Tag chip input
A journal tag box where words become punched bus-ticket chips, with suggestions, duplicate warnings, a tag limit and saved tags.

## What it is
The tags field under a journal post. Type a word and press Enter or comma and it becomes a little bus ticket: uppercase typewriter text, a "No." prefix, a punched hole and a dashed tear-off edge, tilted a degree or so. The tickets rotate through three paper colours. Click the dashed x, or press Backspace on an empty field, to remove one.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tag-chip-input` - root, `data-ik-max`
- `__label`, `__box` - label and the clickable field box
- `__chips` / `__chip` / `__x` - the tickets and their remove buttons (the hole is a radial gradient in the chip background)
- `__field` - the text input
- `__suggest` / `__option` - listbox of matching suggestions
- `__help` - live message; `__popular` and `__pop` - one-click tags

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-text` | text colour |
| `--ik-box-bg`, `--ik-box-edge` | input box |
| `--ik-chip-bg`, `--ik-chip-alt`, `--ik-chip-alt-2`, `--ik-chip-text` | ticket paper colours and ink |
| `--ik-chip-font` | ticket font |
| `--ik-link` | popular-tag links |
| `--ik-focus`, `--ik-warn` | focus ring and warning colours |
| `--ik-chip-time` | pop-in time |

Slots: label, placeholder, help text, `SUGGESTIONS` and `START` in `script.js`, `data-ik-max`.

## Behaviour
Tags are lower-cased, trimmed and de-duplicated. A repeated tag shakes the existing chip. Tags persist in `localStorage` under `ik:tag-chip-input`. Leaving the field with text in it adds that text.

## Accessibility
Input is a combobox with `aria-controls`, `aria-activedescendant` and a listbox. Messages go to an `aria-live` region. Each remove button is labelled "Remove tag ...". Reduced motion disables pop and shake and straightens the tilted tickets.

## Remix ideas
- Torn paper luggage labels with string loops instead of bus tickets.
- Green terminal `[tag]` brackets with a blinking cursor.
- Glossy round sticker-sheet chips with a peel-off corner.
