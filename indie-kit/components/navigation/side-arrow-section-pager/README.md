# Side arrow section pager
A framed page with big arrow buttons on its left and right sides that step through the sections one by one.

## What it is
A pretend museum with four rooms. One room shows at a time inside a gallery frame, while chunky arrow buttons with hard shadows stand on either side. On narrow screens the arrows drop below the page and sit side by side.

## Seen on
- [tabf5.com](https://tabf5.com/museum): left and right SVG arrow buttons at the sides of the page move between sections on desktop.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-side-arrow-section-pager` - root with the tokens and `data-ik-loop`
- `__arrow` (`--prev`, `--next`) - the side buttons holding inline SVG chevrons
- `__viewport` - the framed page and live region
- `__count` - "Room 1 of 4" (`__num`, `__total`)
- `__section` - one room; only one is visible, the rest are `hidden`
- `__art` - a big decorative glyph

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-wall`, `--ik-ink` | page face and text |
| `--ik-arrow`, `--ik-arrow-hover`, `--ik-arrow-off` | arrow states |
| `--ik-frame`, `--ik-plaque` | frame and inner rule |
| `--ik-slide-time` | slide-in time |

Slots: add or remove `__section` elements (the total updates by itself), write the text, and set `data-ik-loop="true"` to wrap from last to first.

## Behaviour
Clicking an arrow, or pressing Left and Right while focus is inside the component, shows the neighbouring section and slides it in from that side. The first and last arrows disable unless looping. Nothing is stored. Reduced motion removes the slide.

## Accessibility
Arrows are labelled buttons; the page is a polite live region so a change is read out; the disabled state is shown by a dashed border as well as colour.

## Remix ideas
- A comic-book page with panel borders and a speech-bubble arrow.
- Dark shrine version with glowing arrows and a candle-lit frame.
- Swap the sections for photo spreads in a scrapbook with torn-paper arrows.
