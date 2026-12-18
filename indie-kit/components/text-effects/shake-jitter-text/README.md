# Shake / jitter text
Letters that tremble out of step with each other, with a nerves slider and a calm-down button.

## What it is
A nervous-text effect: every letter shivers on its own random path, so a line looks like it is shaking with anxiety. The demo is a coffee-ringed diary page with a "nerves" slider and a "take a deep breath" button.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-shake-jitter-text` - root, holds tokens
- `__text` - any element whose text should shake (the script splits it); modifiers `__text--panic` (stronger, faster) and `__text--calm` (still)
- `__word` and `__letter` - built by the script; each letter has its own random `--ik-a` to `--ik-d` and a negative delay
- `__sr` - the plain text for screen readers (the letters are `aria-hidden`)
- `__controls`, `__nerves` (range), `__breath` (toggle button)

## Customise
| Token | Controls |
|---|---|
| `--ik-font-body`, `--ik-font-head` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-rule` | page, text and ruled-line colours |
| `--ik-accent`, `--ik-calm` | panic and calm colours |
| `--ik-amp` | how far a letter moves |
| `--ik-tilt` | how far a letter rotates |
| `--ik-speed` | seconds per shiver cycle |

Slots: any text inside a `__text` element; the controls can be deleted if you want a fixed amount of shaking.

## Behaviour
The script splits each `__text` into word and letter spans and gives each letter random offsets. CSS plays a stepped keyframe animation (a hard jump four times per cycle, like real jitter). The slider writes `--ik-nerves` (a multiplier) on the root; the button toggles `ik-shake-jitter-text--calm`. Nothing is stored. With reduced motion the letters stay still and the page starts in the calm state.

## Accessibility
Screen readers read the original text once from a hidden copy; the shaking letters are hidden from them. The slider and button are real form controls with visible focus. Movement is small position jitter, not flashing, and it stops for reduced motion.

## Remix ideas
- A haunted version: pale green letters with a low, slow tremble and flickering shadows.
- Earthquake news ticker where the amplitude follows a "magnitude" slider.
- A caffeine-meter label for a coffee blog whose jitter grows with each cup counted.
