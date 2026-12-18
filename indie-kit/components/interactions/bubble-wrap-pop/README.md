# Bubble wrap pop
A sheet of plastic bubbles you can pop by clicking or dragging, with an optional synthesized pop sound.

## What it is
Forty-five glossy bubbles on a shipping-box label. Click, tap or drag across them and they collapse into flat dimples with a little squish. A counter keeps score and a New sheet button restocks. Pure stress relief.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bubble-wrap-pop` - root (the box), tokens, `data-ik-cols` and `data-ik-rows`
- `__tape`, `__head` (`__title`, `__sub`) - the box dressing
- `__sheet` - grid of bubbles
- `__bubble` - a button, built by the script; `.is-popped` when popped
- `__status` - live-region counter; `__bar` > `__btn` - sound toggle and New sheet

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-box`, `--ik-box-dark` | cardboard and its edge |
| `--ik-ink` | text colour |
| `--ik-plastic`, `--ik-plastic-dark` | the plastic sheet |
| `--ik-seam` | the dashed sheet border |
| `--ik-popped` | colour of a flat bubble |
| `--ik-pop-time` | length of the squish |

Slots: title, subtitle, completion message in `say()`, grid size through `data-ik-cols` and `data-ik-rows`.

## Behaviour
The script builds the bubbles, tracks how many are popped and, when sound is switched on, plays a noise burst plus a short low thump with WebAudio. Sound is off until the visitor presses the toggle, and the audio context is made only then. Dragging uses `elementFromPoint`, so it works for mouse, touch and pen. Nothing is stored. With reduced motion the squish animation is removed.

## Accessibility
Bubbles are real buttons with `aria-pressed`, and only one is in the tab order; arrow keys, Home and End move between them and Enter or Space pops. Progress is announced politely. Sound is opt-in and the sheet is silent otherwise.

## Remix ideas
- Glitter bubbles in a candy pink sheet for a kawaii page.
- A sheet of tiny worry-bubbles that each reveal a silly affirmation when popped.
- Black plastic bubbles with neon edges for a cyber look.
