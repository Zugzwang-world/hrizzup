# Fridge magnets poetry
Forty-eight word magnets on a fridge door that you drag, or carry with the keyboard, to compose a poem.

## What it is
The classic kitchen toy: a pile of words, a bit of enamel, and an urge to write something strange. Words wobble at small random angles, lift when held and stay where you leave them (your arrangement is remembered). A dashed poem strip along the bottom holds the poem (it starts with a two-line example), and "Read it back" reads only what sits in the strip, gluing suffix magnets such as "s" and "ing" onto the word before.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-fridge-magnets-poetry` - root, tokens
- `__door` - the enamel door; `__handle--top` and `--low` are chrome handles
- `__note` - the paper note stuck on the door
- `__board` - the area the magnets live in
- `__strip` - the dashed poem strip at the foot of the board; magnets inside it are the poem
- `__word` - one magnet (a button), created from the `WORDS` list in `script.js`; `.is-held` while carried
- `__bar` > `__btn`, `__poem` - the buttons and the read-back line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-word-font` | page and magnet fonts |
| `--ik-door-a`, `--ik-door-b`, `--ik-door-edge` | the enamel |
| `--ik-ink` | text and outlines |
| `--ik-chrome-a`, `--ik-chrome-b` | handles |
| `--ik-word-size` | magnet text size |
| `--ik-tile-a` to `--ik-tile-d` | the four magnet colours |

Slots: the word list (`WORDS`), the note text, button labels and the read-back message.

## Behaviour
Magnets are placed in percentages of the board, so layouts survive resizing. Pointer events drag them (mouse, touch and pen), and the picked magnet comes to the front. Positions and tilts are saved in `localStorage` under `ik:fridge-magnets-poetry:v2`. The first layout packs the word bank into rows above the strip with no overlaps (steering around the note) and sets a starter poem in the strip; "Scatter the words" repacks every magnet into the bank and empties the strip. "Read it back" takes the magnets whose middle is below the dashed line, groups them into rows and writes them as lines separated by slashes, joining `s`, `ed`, `ing` and `ly` to the previous word. Nothing animates, so reduced motion needs no change.

## Accessibility
Each magnet is a button. Space or Enter picks one up (`aria-pressed`), arrow keys move it (Shift for larger steps), and Space, Escape or leaving the magnet puts it down. The read-back line is a polite live region. The board sets `touch-action: none` so dragging does not scroll the page.

## Remix ideas
- Haiku night: a dark-blue fridge with silver magnets and only 5- and 7-syllable words.
- A lovelorn goth version: black enamel, blood-red tiles, words about candles and rain.
- Magnetic recipes, with ingredient tiles to drag into a cooking pot.
