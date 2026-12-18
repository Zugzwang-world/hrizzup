# Typewriter typing
A letter that types itself onto cream paper with a block caret, uneven pauses and a retype button.

## What it is
Text appears one character at a time at a human, slightly wobbly pace, longer after punctuation. The caret blinks when idle and stays solid while typing.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-typewriter-typing` - root, tokens, `data-ik-lines` and `data-ik-speed`
- `__head` - small heading
- `__paper` - the sheet with its red margin line
- `__sr` - full text for screen readers
- `__out`, `__text`, `__caret` - the visual typed text and block caret (hidden from screen readers)
- `__machine` - the typewriter body (decorative, `aria-hidden`): `__roller` platen, `__brand` nameplate, `__keys` with `__row`s of round keys (`data-k` holds the character each key types) and the `__space` bar
- `__btn` - retype button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-paper-edge` | paper and its edge |
| `--ik-ink` | typed text colour |
| `--ik-ribbon` | margin line colour |
| `--ik-caret` | caret colour |
| `--ik-btn-bg`, `--ik-btn-text` | button colours |
| `--ik-blink` | caret blink cycle |
| `--ik-size` | text size |
| `--ik-body` | typewriter body colour |
| `--ik-key` | key cap colour |

Slots: `data-ik-lines` (paragraphs separated by `|`), `data-ik-speed` (ms per character), heading, button label. Keep the `__sr` text in step with the lines.

## Behaviour
A timeout chain adds one character at a time, adding extra delay after punctuation, and presses the matching `data-k` key (class `__key--down`) for each character; letters with no key simply press nothing. The button restarts. Timers stop when typing finishes. With reduced motion the full text is shown at once and the caret does not blink. Nothing is stored.

## Accessibility
Screen readers read the whole letter once from `__sr`; the typed copy is `aria-hidden`. The button is a real button with visible focus. Caret blink is about 1 Hz.

## Remix ideas
- Green phosphor terminal boot text with a block cursor.
- Pastel diary page typing a secret with a heart caret.
- A spooky seance board typing messages from "the other side".
