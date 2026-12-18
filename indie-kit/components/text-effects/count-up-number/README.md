# Count-up number
Statistic numbers that count up from zero with an ease-out when scrolled into view, with prefix, suffix, decimals and a replay button.

## What it is
A row of big stat cards. Each number runs from zero to its target when the block first becomes visible, rushing at the start and slowing to a stop, then the card gives a small pop.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-count-up-number` - root; `data-ik-duration` in milliseconds
- `__value` - the span that holds the number and `data-ik-to` (target) and optional `data-ik-decimals`
- `__pre`, `__suf` - prefix and suffix such as `$` or `%`
- `__card` (modifiers `--a` to `--d` pick the colour from `--ik-card-*`) and `__label`
- `__replay` - the replay button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | number font and label font |
| `--ik-ink` | text and outlines |
| `--ik-card-a` to `--ik-card-d` | the four card colours |
| `--ik-board`, `--ik-accent` | panel and stripe/button |

Slots: target numbers, decimals, prefixes, suffixes, labels. Large numbers get thousands separators from `toLocaleString`.

## Behaviour
An `IntersectionObserver` waits until a third of the block is on screen, then a `requestAnimationFrame` loop runs for the duration and stops itself. The button runs it again. Nothing is stored. With reduced motion, or no observer support, the final numbers are shown at once.

## Accessibility
The real final numbers sit in the HTML as the starting text, so no-script visitors see them. While counting, the numbers are not live-announced (no `aria-live`), so screen readers read the final value only when they reach it. The button has a dashed focus ring.

## Remix ideas
- Odometer-style rolling digits for a hit-counter feel.
- A dark neon dashboard with glowing seven-segment numbers.
- A kawaii "friendship stats" board with heart suffixes and pastel cards.
