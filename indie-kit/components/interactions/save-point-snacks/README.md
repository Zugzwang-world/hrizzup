# Save point snacks
A game-style save point with clickable pixel snacks that refill HP and MP, plus a working save slot.

## What it is
A rest stop for visitors: a glowing crystal, six little pixel-art snacks and drinks, and two status bars. Clicking a snack restores some HP and MP and says something in character. "Save game" writes your state to this browser; "New game" wipes it.

## Seen on
- [thegardenofmadeline.neocities.org](https://thegardenofmadeline.neocities.org/): a "Save Point" section with clickable drink and snack pictures in the style of a game checkpoint. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-save-point-snacks` - root and menu window
- `__title`, `__crystal`, `__lede` - heading, animated crystal, intro
- `__stats`, `__stat`, `__bar`, `__fill--hp`, `__fill--mp` - status bars
- `__items` and `__item` - the snack buttons (inline SVG art plus label)
- `__log` - the dialogue window (a polite status region)
- `__actions`, `__btn`, `__file` - save, reset and the slot line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-window`, `--ik-window-2` | the blue menu gradient |
| `--ik-edge`, `--ik-text` | border and text |
| `--ik-hp`, `--ik-mp` | bar colours |
| `--ik-crystal`, `--ik-gold` | crystal and highlight colours |
| `--ik-glow-time` | crystal pulse speed |

Slots: each snack is a button with `data-ik-name`, `data-ik-hp`, `data-ik-mp` and `data-ik-line`; replace the SVG inside it with your own art.

## Behaviour
Each click adds the snack's HP and MP (capped at 60 and 30), nudges the icon and prints a line. Save stores HP, MP, snack count and save count in `localStorage` under `ik:save-point-snacks`; the saved file loads on the next visit. New game clears it. With reduced motion the crystal is still and bars jump instead of sweeping.

## Accessibility
Real buttons, gold focus outline, results announced politely, white text on deep blue. The pixel art is decorative and hidden from screen readers; each button has its text label.

## Remix ideas
- A cosy tea-shop version with watercolour mugs and a steam meter instead of HP.
- A spooky campfire version where snacks restore "courage".
- A sci-fi docking bay with ration packs, oxygen and fuel bars.
