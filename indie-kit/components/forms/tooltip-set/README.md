# Tooltips
Five tooltip styles on toolbar buttons: grey desktop hint, speech bubble, terminal line, parchment scroll and sticker note.

## What it is
Small help bubbles that appear above a button. CSS handles hover and keyboard focus; a short script adds tap-to-toggle for touch, Escape to dismiss and a nudge that keeps the tip on screen.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tooltip-set` - wrapper per button; variants `--retro`, `--bubble`, `--terminal`, `--scroll`, `--sticker`
- `__trigger` - the real button
- `__tip` - the `role="tooltip"` bubble (its `::after` is the arrow)
- `data-ik-open` on the wrapper shows its tip on load

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-trigger-bg`, `--ik-trigger-ink`, `--ik-trigger-edge` | the button |
| `--ik-tip-bg`, `--ik-tip-ink`, `--ik-tip-edge` | the tip and its arrow |
| `--ik-tip-w` | maximum tip width |
| `--ik-fade` | fade time |

Slots: button label, tip text. Each tip needs a unique `id` matched by the button's `aria-describedby`.

## Behaviour
Hover or focus shows the tip. A click or tap toggles it. Escape or tapping elsewhere hides it. The script measures the tip and writes `--ik-shift` so it never leaves the viewport. Nothing is stored. Reduced motion removes the bubble pop and the terminal cursor blink.

## Accessibility
The tip text is linked with `aria-describedby`, tips appear on focus as well as hover, and Escape dismisses them. Text contrast is at least 4.5:1 in every variant.

## Remix ideas
- Hand-drawn wobbly outline bubbles with a doodled tail.
- Tooltips that drop from the top like a window shade.
- Tiny pixel-font hints with a coin sound-free "ding" animation.
