# Cursor trail (sparkles)
Glitter sparkles that follow the pointer across a diary page, with an on/off button.

## What it is
The classic sparkle-pen cursor: every few pixels of pointer travel drops a four-point star that twinkles, drifts down and fades. Here it lives inside a notebook-page card so the effect stays scoped to the component, not the whole window. Taps and finger drags sparkle too, and keyboard users get a burst when they focus a link.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cursor-trail-sparkles` - root: the page card, holds tokens and `data-ik-*` settings
- `__layer` - absolutely positioned, `pointer-events: none` layer the stars are added to
- `__spark` - one star, created and removed by the script
- `__head`, `__title`, `__sub`, `__nav`, `__link` - demo header and navigation
- `__body`, `__entry`, `__side`, `__date`, `__list`, `__moon` - demo content
- `__toggle` - the glitter on/off button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | body and label fonts |
| `--ik-page`, `--ik-ink` | page and text colour |
| `--ik-line`, `--ik-margin` | ruled lines and margin line |
| `--ik-accent`, `--ik-accent-2` | gold and pink highlights |
| `--ik-spark-size` | nominal star size (the script varies it) |
| `--ik-spark-life` | how long a star lives |

Slots: all page text, `data-ik-colors` (comma-separated star colours) and `data-ik-gap` (pixels of travel between stars).

## Behaviour
`pointermove` on the root drops a star whenever the pointer has travelled `data-ik-gap` pixels; `pointerdown` drops a small burst. At most 70 stars exist at once and each removes itself when its animation ends, so there is no running loop. The on/off choice is saved in `localStorage` under `ik:cursor-trail-sparkles`. With reduced motion, stars are half as frequent and simply fade in place instead of falling and spinning.

## Accessibility
The layer is `aria-hidden` and never takes pointer events, so text stays selectable and clickable. Sparkles are small and short-lived and never cover more than a few words at once. The toggle is a real button with `aria-pressed`. Focusing a link or button with the keyboard triggers a burst. Nothing flashes.

## Remix ideas
- Swap the stars for tiny snowflakes in pale blue for a winter-holiday page.
- Make the stars copper and ember-orange, falling upward, for a campfire storytelling page.
- Use only white and lilac with a longer life for a calm, dreamy poetry blog.
