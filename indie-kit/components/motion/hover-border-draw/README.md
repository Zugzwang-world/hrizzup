# Hover border draw
A border that draws itself around any box, heading or button on hover, one side after another, and retraces when you leave.

## What it is
A pen-line hover. A pseudo-element holds four hairline gradients whose lengths are driven by one registered number, `--ik-p`, that transitions from 0 to 4. Each whole number is one side: top, right, bottom, left. No images, no SVG, and it fits any size of element.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-hover-border-draw` - put on any element that can hold a pseudo-element (not `<img>`; wrap it)
- `::after` - the four-sided line
- `--amber`, `--pink` - optional colour variants
- `[data-ik-on]` - holds the drawn state (the demo switch sets it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.3s to 1.5s | time to draw all four sides |
| `--ik-delay` | 0s to 0.3s | wait before drawing |
| `--ik-ease` | `linear`, or any easing | pen speed |
| `--ik-color` | any colour | line colour |
| `--ik-width` | 1px to 6px | thickness |
| `--ik-gap` | 0px to 10px | distance outside the element |

Slots: whatever the element holds.

## Behaviour
CSS only: `@property --ik-p` is a typed number so the browser can transition it. `:hover`, `:focus-visible` or `[data-ik-on]` sets it to 4; leaving sets it back to 0, so the line is erased in reverse. Reduced motion: the finished border fades in instead of being drawn.

## Accessibility
The drawn border also acts as a focus indicator for keyboard users. Needs a browser that supports `@property` (all current ones); elsewhere the border simply does not appear.

## Remix ideas
- A dashed hand-inked border by swapping the gradients for dashed repeats.
- A glowing neon outline on a dark menu with a thick `--ik-width` and a drop-shadow.
- Corner-bracket targeting frames for a game-style gallery.
