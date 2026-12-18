# Decision wheel
A fairground prize wheel that picks one of your choices, with chips to add and remove options.

## What it is
Can't decide? Press SPIN and a bulb-ringed wheel whirls and slows to a stop under a pointer. The choices live in a small panel where you can add your own or remove some. The wheel redraws itself to match.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-spin-wheel` - root, holds the tokens and `data-ik-options` (choices separated by `|`)
- `__stagebox` - `__title`, `__wheelwrap` (`__pointer`, `__svg` with `__rotor`, `__rim`, `__bulbs`, `__hub`), `__spin`, `__result`
- `__panel` - `__sub`, `__chips` (each `__chip` with `__x`), `__form` (`__input`, `__add`), `__reset`
- Wedges get `__w1` to `__w6` and their labels `__t1` to `__t6`; the winner also gets `__w--win`

## Customise
| Token | Controls |
|---|---|
| `--ik-c1` to `--ik-c6` | the six wedge colours, repeating |
| `--ik-dark`, `--ik-light` | ink and card colours |
| `--ik-rim` | frame and rim colour |
| `--ik-bulb` | rim bulbs |
| `--ik-spin-time` | how long a spin lasts |
| `--ik-font`, `--ik-body-font` | display and text font stacks |

Slots: the title, `data-ik-options`, and the result lines in `script.js`. Between 2 and 12 choices are allowed.

## Behaviour
The script draws the wedges as SVG paths. On SPIN it picks the winner first, then rotates the wheel several turns so that exactly that wedge stops under the pointer, so the visual result always matches the answer. The winner is outlined at the end. The list is saved in `localStorage` under `ik:spin-wheel`; Reset restores `data-ik-options`. With reduced motion the wheel jumps straight to the result.

## Accessibility
The wheel is decorative; the result is announced in a live region as text. Chips have a labelled remove button and the input has a visible label. Everything is a real button, input or form.

## Remix ideas
- A pixel-art roulette on a casino-green felt table.
- A cute spinning cake where each slice is a choice.
- A haunted planchette board that "points" to an answer.
