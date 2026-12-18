# Rating input (hearts)
Five-heart rating built on real radio buttons, with hover preview, a pop on choice, a mood caption and a clear button.

## What it is
The "how did you like it?" row found under recipes, fan fiction and guestbook entries, with hearts instead of stars. Hearts are CSS-lit from the right-to-left sibling trick, so hover preview needs no script.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rating-input-hearts` - root form, holds tokens and `data-ik-name`
- `__set` and `__legend` - fieldset and its title
- `__row` - reversed flex row of inputs and hearts
- `__input` - hidden radio; `__heart` - its label
- `__sr` - hidden text for each heart
- `__caption` - live mood line; `__tally`, `__avg`, `__count` - community average
- `__clear` - clears the rating

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-heart-off`, `--ik-heart-on` | empty and chosen heart colours |
| `--ik-heart-edge`, `--ik-heart-hover` | outline/focus and hover colours |
| `--ik-heart-size` | heart size |
| `--ik-text`, `--ik-panel`, `--ik-panel-edge` | panel colours |
| `--ik-pop-time` | pop length |

Slots: legend, the captions in `script.js`, the average and count, `data-ik-name` (radio group name). For another number of hearts add or remove input/label pairs (highest value first).

## Behaviour
Choosing a heart shows a caption, pops it, folds your vote into the shown average and saves it in `localStorage` under `ik:rating-input-hearts:<name>`. Clear removes it. Reduced motion drops the pop and tilt.

## Accessibility
Radios in a fieldset with a legend, so arrow keys and screen readers work natively; hearts have visible focus rings; caption is `aria-live="polite"`.

## Remix ideas
- Pixel stars with a chunky 8-bit outline for a game review page.
- Chilli peppers for a hot-sauce blog, with captions from "mild" to "call an ambulance".
- Candle flames that light up one by one on a gothic memorial page.
