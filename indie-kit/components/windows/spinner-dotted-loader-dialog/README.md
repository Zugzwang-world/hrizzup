# Spinner and dotted loader dialog
A one-bit install dialog with a stepping spinner at the top and a row of dots that lights up as a divider and progress meter.

## What it is
A fake installer in black and cream with a magenta accent. A pinwheel spinner turns in eight steps beside the message, a dashed packing list ticks off each file as it lands, a row of sixteen dots across the middle works as both divider and loader, and a ticked bar sits below. Install runs four silly stages, then offers "Again".

## Seen on
- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - a loader spinner picture at the top and a dotted loader animation as a divider. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-spinner-dotted-loader-dialog` - root, tokens and `data-state` (`idle`, `running`, `done`)
- `__win`, `__bar`, `__stripes`, `__title` - window and title bar
- `__top`, `__spinner`, `__msg`, `__head`, `__sub` - spinner and messages
- `__list`, `__legend`, `__items`, `__item` (`.is-busy`, `.is-done`), `__box`, `__name`, `__size` - the packing list
- `__dots` - the dotted divider and loader (`i.is-on` lit dots)
- `__meter`, `__fill`, `__pct`, `__free` - the progress bar and its footnote
- `__btns`, `__btn` - Install, Cancel

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | text and title fonts |
| `--ik-ink`, `--ik-paper` | the black and cream |
| `--ik-accent`, `--ik-dot-off` | lit and unlit dots |
| `--ik-spin-time` | spinner turn time |

Slots: title, messages, the packing-list file names (one per step), the `STEPS` array in `script.js` and `data-ik-step-ms`.

## Behaviour
Install starts a timer that advances one stage per interval, filling the bar, lighting dots and ticking the matching packing-list line (the current one is shaded, finished ones get a magenta tick and strike-through). Cancel or Stop resets; Close and Again return to the start. Nothing is stored. Reduced motion stops the spinner and removes the bar transition.

## Accessibility
The bar is a `progressbar`, the message is a polite status, and every control is a native button. Nothing flashes.

## Remix ideas
- A pastel handheld "downloading" screen with a heart spinner.
- A hospital-green terminal boot with block characters.
- Swap the dots for a chain of tiny bouncing balls.
