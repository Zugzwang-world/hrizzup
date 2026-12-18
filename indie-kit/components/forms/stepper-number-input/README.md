# Number stepper
Big minus and plus buttons around a number box with limits, hold-to-repeat, arrow keys and a running subtotal note.

## What it is
The quantity picker for an order slip or a "how many guests" box. Click to nudge, hold to run, type a number, or use the keyboard. Limits are enforced with a friendly message.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-stepper-number-input` - root with `data-ik-min`, `-max`, `-step`, `-unit` (price each), `-noun`
- `__label` - visible label
- `__row` - groups the controls
- `__btn` - minus and plus (`data-ik-dir="-1"` and `"1"`)
- `__field` - the number box (`role="spinbutton"`)
- `__note` - live line such as `3 slices = $2.25`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink` | text colour |
| `--ik-btn-bg`, `--ik-btn-edge`, `--ik-btn-hot` | button colours |
| `--ik-field-bg` | number box |
| `--ik-warn`, `--ik-focus` | warning and focus colours |
| `--ik-size` | control size |

Slots: label, starting value, the data attributes above.

## Behaviour
A click changes the value by one step; holding a button for 450 ms starts repeating until the limit. Typed values are clamped on change. Buttons disable at min and max. Nothing is stored. Reduced motion slows the repeat and removes the bump.

## Accessibility
Native text input given `role="spinbutton"` with value attributes; arrow, Page and Home/End keys supported; buttons have explicit names; the note announces changes politely.

## Remix ideas
- Pixel hearts or coins that fill as the number rises.
- A slot-machine reel that rolls to each new number.
- A cottagecore seed-packet counter with stitched borders.
