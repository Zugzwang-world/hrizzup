# Bright rain splash with warnings
A loud, bright entrance page with falling rain, honest warnings and one bobbing enter button.

## What it is
A whole-page starter template for a site's front porch: a rainy sky header with a letter-spaced lowercase title, a welcome, short notes, a warnings box about moving pictures, bright colours and flashing, viewing-size badges and a single way in.

## Seen on
[cloudcover.neocities.org](https://cloudcover.neocities.org): borrowed the short single-column entrance structure and its bright, upfront-warnings mood; all text and art here are our own.

## Anatomy
1. `__header` (with `__rain`, `__cloud`, `__title`): rain header and spaced title (`stretch-squash-title`).
2. `__welcome`: welcome heading and line (`splash-enter-page`).
3. `__notes`: short notes list (`splash-enter-page`).
4. `__warnings` (with `__sign`, `__still`): warnings box (`notice-warning-boxes`).
5. `__best` (`__badge`): design-size and turn-sideways badges (`badge-best-viewed`).
6. `__enter` (`__button`): the single animated enter button (`splash-enter-page`).
7. `__footer`: a small sign-off.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | page card background |
| `--ik-ink` | text and outline colour |
| `--ik-accent` | enter button and drop shadow |
| `--ik-sky` | header sky |
| `--ik-warn` | warning border and sign |
| `--ik-border` | borders |
| `--ik-heading-font` | headings |
| `--ik-body-font` | body text |
| `--ik-rain-speed` | raindrop fall time |

Slots: the title, welcome text, notes, warnings, badges, enter link and footer.

## Behaviour
The "hold the rain still" button toggles a `--still` modifier that pauses every animation, and remembers the choice in `localStorage` (`ik:bright-rain-splash-warnings`). `data-ik-still="true"` starts it paused. Reduced motion starts it paused and removes the CSS loops.

## Accessibility
All warnings are plain text before the enter link; the switch is a real button with `aria-pressed`; the enter link has a dashed focus ring; nothing flashes.

## Remix ideas
- A snowy night version: navy sky, white flakes, ice-blue enter button.
- A sunburnt summer gate: orange sky, heat-shimmer title, sunscreen warning.
- A quiet pastel version for the same structure, with the warnings swapped for a site map.
