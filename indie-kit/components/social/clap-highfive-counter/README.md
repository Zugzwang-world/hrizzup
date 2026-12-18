# High-five counter
A big arcade button shaped like a hand: press it to add a high five, watch the combo bar fill and the +1s float away.

## What it is
A reaction counter for a page or post, in the spirit of a clap button. Pressing the hand adds one high five to the total, and quick presses build a combo with louder shouts.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cloverstar.neocities.org](https://cloverstar.neocities.org/) - Web Clap embed for visitors to send claps.
- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org/) - Clap button.
- [herotrap.neocities.org](https://herotrap.neocities.org/) - Image button linking to a web-clap page.
- [petrapixel.neocities.org](https://petrapixel.neocities.org/) - Clap button widget.

## Anatomy
- `.ik-clap-highfive-counter` - root, `data-ik-start` is the starting total
- `__title`, `__total` (`__num`, `__sr`, `__unit`)
- `__arena` holding the `__hand` button (inline SVG) and temporary `__pop` elements
- `__combo`: `__label`, `__bar`, `__fill`, `__shout`
- `__mine` with `__yours` and `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | display and body fonts |
| `--ik-panel`, `--ik-text` | panel colours |
| `--ik-pink`, `--ik-cyan`, `--ik-sun` | neon colours |
| `--ik-hand-size` | hand button size |
| `--ik-pop-time` | spare timing token |

Slots: the title, `data-ik-start`, and the `SHOUTS` list in `script.js`.

## Behaviour
Each press adds one to your own count (kept in `localStorage` under `ik:clap-highfive-counter`) and the shown total is the start number plus yours. A real site would post to a server. Presses within 1.4 seconds build a ten-step combo that decays. Reduced motion hides the floating +1s and removes transitions.

## Accessibility
The hand is a native button with a label, so Enter, Space and key repeat work. The six-digit display is hidden from screen readers in favour of one plain number. The combo shout is a polite status. No flashing.

## Remix ideas
- A soft pastel heart that squishes and spills confetti.
- A pixel-art thumbs-up with a chiptune coin-ding for each press.
- A paper-craft clapping hands stamp on a tally-mark scoreboard.
