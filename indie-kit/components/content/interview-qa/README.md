# Interview Q&A
A pop-art zine interview with a pull quote, a doodle and alternating speech-bubble questions and answers.

## What it is
A question-and-answer interview in the format of a handmade magazine feature: loud headline, a kicker sticker, a big pull quote and a conversation where each speaker has a name tag and a bubble. Questions are bold on white; answers sit on mint.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-interview-qa` - root, tokens
- `__head` - `__kicker`, `__title`, `__by`
- `__body` - wrapping flex area
- `__pull` - `blockquote` and a `__doodle` SVG
- `__dialogue` - a `dl`; each `__turn` (`--q` or `--a`) holds a `dt` with `__who` and a `dd` with the words
- `__foot` - closing links

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-paper`, `--ik-ink` | page and ink |
| `--ik-q-bg`, `--ik-a-bg` | the two bubble colours |
| `--ik-accent`, `--ik-accent-2` | kicker, pull quote and name tags |
| `--ik-border` | outlines and hard shadows |

Slots: add a turn by copying a `__turn` block; swap speaker names.

## Behaviour
No script and no animation. The pull quote and the dialogue wrap into one column on narrow screens.

## Accessibility
Each name is in a `dt` paired with a `dd`, so the speaker is available to assistive technology. Bubbles have strong borders and 4.5:1 contrast. Links have a visible focus ring.

## Remix ideas
- A chat-app look with timestamps, read ticks and rounded bubbles on a phone screen.
- A film-script version in Courier with character names centred in capitals.
- A radio-show transcript with a waveform strip and `[LAUGHS]` cues.
