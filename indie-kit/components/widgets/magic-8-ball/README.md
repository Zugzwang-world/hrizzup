# Fortune eight-orb
A glossy black fortune orb: type a question, shake it, and an answer floats up in the blue window with a small aside.

## What it is
A pure CSS sphere with a window. Ask a question (or just press the ball), it shakes, and one of fifteen replies in the old yes/maybe/no spread appears, with a joke below.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [devhank.neocities.org](https://devhank.neocities.org/) - Embedded magic 8 ball widget.

## Anatomy
- `.ik-magic-8-ball` - root panel and tokens
- `__title`, `__form`, `__label`, `__input`, `__shake` - the question form
- `__ball`, `__shine`, `__window` - the sphere
- `__eight`, `__tri`, `__answer` - the 8 face and the answer triangle
- `__result` - status line
- `--shaking`, `--answered` - state classes

## Customise
| Token | Controls |
|---|---|
| `--ik-ball`, `--ik-ball-hi` | sphere colours |
| `--ik-window`, `--ik-tri`, `--ik-answer` | window, triangle and its text |
| `--ik-panel`, `--ik-border`, `--ik-text` | panel |
| `--ik-font`, `--ik-size` | font and ball size |
| `--ik-shake-time` | shake length |

Slots: title, placeholder, the `ANSWERS` array (text and aside).

## Behaviour
Submitting the form or pressing the ball shakes it, waits 0.9s, picks an answer (never the same twice in a row) and fades it in. Nothing is stored. Reduced motion skips the shake and the wait is shortened.

## Accessibility
Native form, input with label, button ball. Results go to a polite `role="status"` region. No flashing.

## Remix ideas
- A pastel crystal ball with floating stars and sparkles.
- A pixel-art arcade fortune machine with a coin slot.
- A kitchen "decider" jar with paper strips instead of an orb.
