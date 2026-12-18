# Wave bounce letters
Letters hop one after another so a little wave runs through a headline; type your own words and watch them bounce.

## What it is
A headline split into letters, each with the same hop animation delayed by its position. Letters take turns in four candy colours. The demo is a bakery postcard: the headline, three menu-board items and a "HOT TRAY!" badge all wave, each at its own hop height, plus a text box. Every element marked `data-ik-wave` is split.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-wave-bounce-letters` - root, tokens, `data-ik-delay`
- `__text` - element marked `data-ik-wave`, rebuilt into letters
- `__word`, `__ch` - word wrapper and single letter (index in `--i`)
- `__form`, `__label`, `__input`, `__btn` - the "try your own words" form
- `__board`, `__menu`, `__dots` - menu board whose item names also wave
- `__badge` - tilted sticker with its own smaller wave
- `__small`, `__line`, `__sign` - plain text

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-card-bg`, `--ik-ink`, `--ik-border` | card, text and frame |
| `--ik-c1` to `--ik-c4` | the four letter colours |
| `--ik-height` | how high letters hop |
| `--ik-speed` | one hop cycle |
| `--ik-size` | headline size |

Slots: headline text, small line, prompt line, `data-ik-delay` (seconds between letters).

## Behaviour
On load the script splits the headline into spans. Submitting the form rebuilds the headline from the input (text only, set through `textContent`). Nothing is stored. Reduced motion stops the hopping.

## Accessibility
The whole headline is exposed once through `aria-label`; letter spans are hidden. The form has a real label, input and button. Colours on the cream card pass 4.5:1.

## Remix ideas
- Slow, sleepy waves for a night-sky lullaby page title.
- Pixel font letters hopping like a platformer score.
- Only wave on hover for a navigation menu word.
