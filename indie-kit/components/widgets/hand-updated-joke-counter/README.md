# Hand-updated joke counter
A chalkboard counter that says plainly its number is updated by hand, with tally marks, an edit form and a staleness note.

## What it is
"There is currently 7 jokes." A counter that is honest about being manual: the board admits the number comes from a person with a pencil, shows when it was last touched and tells you when it has probably gone stale. The owner (in the demo, anyone) can open the edit form and write a new number, and a chalk `<details>` list (`__file`) shows a few of the jokes on file.

## Seen on
- [njn.neocities.org](https://njn.neocities.org/): a counter sentence about the number of jokes, stated to be updated by hand. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-hand-updated-joke-counter` - root; `data-ik-start` and `data-ik-updated` set the written-in value and date
- `__title` - board heading
- `__sentence`, `__num` - the sentence and the number
- `__tally`, `__group`, `__stroke` - chalk tally marks built by the script (every fifth is a diagonal strike)
- `__honest`, `__stale` - the honesty line and the "probably wrong" note
- `__btn`, `__form`, `__input` - the edit controls
- `__fine` - status message

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-board`, `--ik-chalk`, `--ik-chalk-dim` | board and chalk |
| `--ik-frame`, `--ik-frame-dark` | wooden frame |
| `--ik-hi` | number and main button |
| `--ik-warn` | stale warning |

Slots: the noun ("jokes"), the starting number and date on the root, and the honesty sentence. In a real site, drop the edit form and just change `data-ik-start` by hand.

## Behaviour
The script draws tally marks up to 100, pluralises the noun, shows the date and how many days old it is (a warning after 30). "Update by hand" opens a number field; "Write it down" saves number and today's date in `localStorage` under `ik:hand-updated-joke-counter`; "Rub out" clears it back to the written-in values. With reduced motion the number does not scrawl in.

## Accessibility
Plain sentence, labelled number input, polite status messages, focus returned to the edit button. Chalk on dark green exceeds 4.5:1.

## Remix ideas
- A museum-label version: "Number of objects on display: 3 (counted Tuesday)".
- A shop-window sign with flip numbers and "last updated by Dad".
- A pencil-and-notebook margin tally with ink blots.
