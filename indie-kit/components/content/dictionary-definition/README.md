# Dictionary definition
A two-column printed dictionary page with guide words, pronunciation, numbered senses, examples and foldaway notes.

## What it is
Define your own in-jokes, fandom words or glossary terms like a real reference book page. Entries flow into two columns, one on phones.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-dictionary-definition` - the page and token holder
- `__guide` - running header with guide words
- `__columns` - the grid of entries
- `__entry` - `__word`, `__say` (`__ipa`, `__pos`), `__senses`, `__example`, `__see`, `__more` (a details note)
- `__foot` - colophon line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | entry and header fonts |
| `--ik-paper`, `--ik-text` | page and text |
| `--ik-word`, `--ik-accent` | headword and pronunciation colours |
| `--ik-muted`, `--ik-rule` | examples and lines |

Slots: every word, sense, example and note.

## Behaviour
No script. Notes open with the browser's own details control.

## Accessibility
Real headings, ordered lists and details. Colours keep 4.5:1 contrast on the paper.

## Remix ideas
- A glossy neon "UrbanSlang" card with a thumbs-up counter.
- A hacker jargon-file entry in monospace on black.
- A children's picture dictionary with a big emoji beside each word.
