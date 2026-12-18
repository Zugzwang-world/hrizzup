# Bevelled buttons
A family of chunky two-tone bevelled push buttons: default, wide, disabled and toggle-in toolbar squares.

## What it is
The raised grey button of the desktop-dialog era, drawn with four stacked inset shadows. Pressing it swaps the light and dark edges and nudges the label one pixel. Includes a default button with an extra outline, a wide button, disabled, and toolbar toggles that stay pushed in.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-buttons-bevel-set` - every button; the tokens live here
- `--default` - extra dark outline, for the main answer
- `--wide` - a long button for a single action
- `--tool` - a small square toggle for toolbars (add `data-ik-toggle` and `aria-pressed`)
- `:disabled` - embossed text, no press

## Customise
| Token | Controls |
|---|---|
| `--ik-face` | button face |
| `--ik-light`, `--ik-light-soft` | bright and soft highlight edges |
| `--ik-shadow`, `--ik-edge` | inner shadow and dark outer edge |
| `--ik-text`, `--ik-text-disabled` | label colours |
| `--ik-font`, `--ik-size` | label type |
| `--ik-pad` | padding |

Slots: the labels, which button carries `--default`, and which are toggles.

## Behaviour
CSS draws every state. The small script only flips `aria-pressed` on buttons that have `data-ik-toggle`. Nothing is stored and nothing animates.

## Accessibility
Real `<button>` elements, a dotted focus outline inside the face, pressed state announced through `aria-pressed`, text contrast above 4.5:1 (disabled text is deliberately faint, as disabled controls are exempt).

## Remix ideas
- Pastel mint faces with plum edges for a cosy diary site.
- Dark "night mode" bevel with neon-green labels.
- Round the corners and add a gradient for a late-2000s toolbar.
