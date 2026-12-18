# CD corner music link
A spinning CD in the page corner that toggles background music, with a note that sound stays off until pressed.

## What it is
The classic "this page has music" corner. A shiny disc plus a warning so nobody gets surprised. It sits absolutely inside a positioned parent, so place it in a relatively-positioned page or change `position` to `fixed`.

## Seen on
- [fuchi.neocities.org](https://fuchi.neocities.org/): a CD icon that starts the music, with a page warning about autoplay. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-cd-corner-bgm-link` - root, positioned in the corner
- `__warn` - the heads-up note
- `__btn` - the toggle button, holding `__disc`, `__hole` and `__text`

## Customise
| Token | Controls |
|---|---|
| `--ik-disc-a`, `--ik-disc-b`, `--ik-disc-c` | rainbow sheen |
| `--ik-hole` | centre hole |
| `--ik-text` | label colour |
| `--ik-warn-bg`, `--ik-warn-ink` | warning note |
| `--ik-font` | font |
| `--ik-disc-size`, `--ik-spin-time` | size and spin speed |

Slots: warning wording, label and the arpeggio constants in `script.js`.

## Behaviour
Nothing plays at load. The first press creates the audio context and loops a soft arpeggio; the next press pauses it. Replace the synth with an `<audio loop>` element to use a real file. Reduced motion: the disc does not spin.

## Accessibility
One button, `aria-pressed`, warning linked with `aria-describedby`.

## Remix ideas
- Mini-disc in smoked plastic, bottom-left.
- A cassette corner that flips over.
- A pixel jukebox coin slot.
