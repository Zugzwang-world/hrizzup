# Hangman
A chalkboard word-guessing game with an SVG gallows that draws itself.

## What it is
Guess the hidden word letter by letter. Each wrong guess chalks another body part onto a friendly gingerbread figure; six wrong guesses and he is toast. Every word has a little hint, and the win-loss tally is remembered.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hangman` - root and tokens
- `__board`: `__title`, `__hint`, `__word` (one `__chunk` per word, holding `__slot` letters, so words never split), `__status`, `__keys` (26 buttons), `__foot` (buttons and score)
- `__figure`: `__svg` with `__frame`, `__man`, six `__part` shapes and a `__face`; `__lives`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | chalk handwriting font |
| `--ik-board`, `--ik-board-edge` | board and frame |
| `--ik-chalk`, `--ik-chalk-dim` | text and faded text |
| `--ik-accent` | title and the figure |
| `--ik-wrong`, `--ik-right` | miss and hit colours |
| `--ik-line` | underline thickness |

Slots: the `WORDS` array (word and hint pairs) at the top of `script.js`, the title.

## Behaviour
Picks a random word (never the same twice in a row). Clicking a letter or pressing its key guesses it. Wins and losses are saved in `localStorage` as `ik:hangman`. "New word" skips ahead; "Reset score" clears the tally. Reduced motion removes the line-drawing transition.

## Accessibility
Real buttons for every letter, keyboard guessing from anywhere on the page (ignored inside text fields), spoken word state and a polite status line. Colour is never the only signal: hit letters are underlined, missed ones struck through.

## Remix ideas
- A spooky version with a haunted house window that lights up room by room.
- A neon arcade look with a cassette tape unspooling as lives run out.
- A garden theme where a flower wilts petal by petal.
