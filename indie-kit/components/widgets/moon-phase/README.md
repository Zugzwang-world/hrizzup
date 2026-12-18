# Moon phase
An SVG moon whose lit shape is computed locally from the date, with phase name, percent lit, next full and new moon and a date picker.

## What it is
A sidebar moon that works offline. It counts days from a known new moon in the year 2000 and draws the lit part with two arcs. Pick any date to see that night.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - Lunar section: the moon today.
- [wygolvillage.neocities.org](https://wygolvillage.neocities.org/) - Moon Module widget.

## Anatomy
- `.ik-moon-phase` - root panel, tokens and config
- `__svg` with `__halo`, `__dark`, `__lit`, `__rim` - the drawing; `__craters` (`--dim`, `--lit`) are drawn by the script
- `__name`, `__facts` - phase name and numbers
- `__pick`, `__date` - the date input
- `__reset` - return to tonight

## Customise
| Token | Controls |
|---|---|
| `--ik-sky`, `--ik-border` | panel |
| `--ik-lit`, `--ik-lit-crater`, `--ik-dark` | moon colours |
| `--ik-text`, `--ik-accent` | text and controls |
| `--ik-font`, `--ik-size` | font and moon size |

Slots: title, the `JOKES` array, `data-ik-hemisphere="south"` flips the lit side.

## Behaviour
Phase = days since new moon modulo 29.53059. The lit path and a clip path for the craters are rewritten when the date changes. Accuracy is within about a day, fine for decoration. Nothing stored; no animation.

## Accessibility
The SVG's aria-label gives phase and percent. Native date input and button. No motion.

## Remix ideas
- Hand-inked woodcut moon on parchment with tide notes.
- Kawaii sleepy moon with a face that yawns as it wanes.
- Pixel moon on a green terminal for an almanac page.
