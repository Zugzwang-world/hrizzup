# Cheat-code typing
Type a secret word anywhere on the page and something delightful happens: stars fall, colours spin, ghosts drift or the page tilts.

## What it is
An old arcade trick for personal sites. The demo is a "Pixel Parlour" title screen with four hidden words and riddle-style hints. Typing a word with the keyboard, with no input focused, fires its effect and marks the word as found on the list. A small input box is there for phones, which have no hardware keyboard.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cheat-code-typing` - root; `data-ik-codes` lists the secret words, comma separated
- `__fx` - an overlay where falling stars and ghosts are spawned
- `__head`, `__title`, `__tag` - the heading
- `__codes` / `__code` / `__word` / `__hint` - the checklist; `is-found` marks a discovered word
- `__buffer` / `__typed` / `__cursor` - the live "what you typed" readout
- `__form`, `__input`, `__go` - the touch-friendly fallback
- `__status` - live message

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-bg`, `--ik-panel` | cabinet and panel colours |
| `--ik-ink`, `--ik-dim` | main and quiet text |
| `--ik-hot`, `--ik-cool`, `--ik-gold` | neon accents |
| `--ik-fx-time` | nominal effect length |

Slots: the lore text, hints, and the code list in `data-ik-codes`. To add a new word, add it to the attribute, add a list row with a matching `data-code`, and give it a branch in `run()` in `script.js`.

## Behaviour
A document-level `keydown` listener keeps the last 12 letters typed (ignoring shortcuts and any text field) and clears them after 2.5 seconds of silence. When the buffer ends with a code, its effect plays for about four seconds. Found words are remembered in `localStorage` under `ik:cheat-code-typing`. With reduced motion, rain drops only a few stars that vanish at once and the disco effect becomes a still colour shift.

## Accessibility
Nothing depends on the secret keyboard route: the labelled input and Enter button do the same job and work with screen readers and touch. Results are announced through a `role="status"` line. Effects never cover the text and the page is never made unreadable. No rapid flashing.

## Remix ideas
- A haunted-house version where words summon ghosts, bats and a flickering candle.
- A tiny spy-agency terminal where passphrases unlock "classified" notes.
- A kawaii bakery where typing a pastry name rains that pastry.
