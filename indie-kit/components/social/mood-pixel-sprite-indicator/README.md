# Mood pixel sprite indicator
A tiny pixel creature on a handheld screen whose two-frame animation shows your mood, with a name plate, a note and four switchable moods.
## What it is
The classic "how am I" corner of a personal site, done as a little animated sprite instead of a text line. A blob called Mochi lives on a green LCD; it bobs between two frames and changes face and colour for happy, sleepy, busy and grumpy. Beside it a plate says the mood in words, with a note and a time.
## Seen on
Observed on [ita.toys](https://ita.toys/): a small animated picture works as a mood indicator. Ours is an original rebuild of the idea with a creature drawn from scratch in code.
## Anatomy
- `.ik-mood-pixel-sprite-indicator` - root, with a `--happy`, `--sleepy`, `--busy` or `--grumpy` modifier and `data-ik-mood`
- `__shell`, `__screen`, `__canvas`, `__scan`, `__brand` - the handheld and its 16x15 pixel canvas
- `__plate`, `__kicker`, `__mood`, `__note`, `__stamp` - the text side
- `__picker`, `__chip` - demo mood buttons (remove them on a real site and set the mood by hand)
- `__hint` - small help line
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-pixel-font` | body and mood fonts |
| `--ik-shell`, `--ik-shell-edge` | device colours |
| `--ik-lcd`, `--ik-lcd-dark` | screen colours |
| `--ik-plate`, `--ik-ink`, `--ik-accent` | card, text and shadow |
| `--ik-sprite-size` | screen width (180px to 320px) |
| `--ik-body`, `--ik-shade`, `--ik-hi`, `--ik-out`, `--ik-extra` | creature palette; each mood modifier overrides them |

Slots: the MOODS table in script.js holds each mood's label, note, time stamp and its pixel features per frame.
## Behaviour
Each mood is a list of face pixels drawn over a shared body, in two frames that swap every 0.45 seconds. Picking a mood updates the class, text and picture and is remembered in `localStorage` under `ik:mood-pixel-sprite-indicator`. Poking the screen makes the creature hop. The animation stops when the tab is hidden, and with reduced motion only the first frame is shown.
## Accessibility
The picture is `aria-hidden` because the mood is stated in text, announced politely when it changes. Chips use `aria-pressed` and show a focus ring. No flashing; the frame swap is under 3 times a second.
## Remix ideas
- A moth, a ghost or a plant in place of the blob, with moods as weather.
- Four-colour Game-Boy-style green palette on a transparent handheld.
- A sticker-sheet layout where the creature sits on a pink heart and a speech bubble holds the note.
