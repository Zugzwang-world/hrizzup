# Rainbow cycle text
Every letter walks through the rainbow, each a beat behind its neighbour so a colour wave rolls along the headline.

## What it is
A headline that is split into letters by a tiny script. Each letter runs the same six-colour keyframe loop with a staggered delay. A button pauses the show.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frammyjammy.com](https://frammyjammy.com/settings) - Rainbow animated text that the settings page can disable.

## Anatomy
- `.ik-rainbow-cycle-text` - root, tokens, `data-ik-step`
- `__small`, `__line` - plain supporting text
- `__title` - the element marked `data-ik-rainbow`, whose text gets split
- `__word` - one wrapper per word so lines break between words only
- `__ch` - one letter, with its index in `--i`
- `__rules` - rink-rules list whose leading words also cycle
- `__badge` - tilted ticket with its own rainbow line
- `__btn` - pause toggle

Every element marked `data-ik-rainbow` is split; letter indexes restart per element.

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | headline font |
| `--ik-bg`, `--ik-border` | panel and its frame |
| `--ik-c1` to `--ik-c6` | the six cycle colours |
| `--ik-text` | normal text colour |
| `--ik-speed` | one full cycle |
| `--ik-size` | headline size |

Slots: the headline text, small line, body line, and `data-ik-step` (seconds of offset between letters).

## Behaviour
The script copies the headline's text into per-letter spans and sets `--i`; CSS does the colour cycling. The button toggles a class that pauses the animation. Nothing is stored. Reduced motion stops the cycle and leaves a fixed rainbow by letter position.

## Accessibility
The headline keeps its full text in `aria-label`; letter spans are hidden. The pause control is a real button with `aria-pressed`. Colours are all bright on a near-black panel.

## Remix ideas
- Pastel candy-floss colours on a kawaii bakery sign.
- A slow two-colour sunset cycle for a vaporwave page header.
- Let the cycle run only on hover over a nav link.
