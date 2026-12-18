# Cover-flow carousel
A 3D shelf of album covers: the middle one faces you, the rest fan away at an angle with reflections.

## What it is
A music-library browser in brushed-aluminium chrome. Seven drawn album covers sit on a dark stage; click one, press the arrow keys, swipe or use the buttons to bring it to the middle and see its title, artist and year below.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-carousel-coverflow` - root with tokens
- `__bar` - the chrome title strip with `__bar-count`
- `__stage` (focusable) > `__row` > `__item` (one cover; `data-title`, `data-artist`, `data-year`) holding an SVG
- `__arrow` (prev/next) and `__info` with `__name` and `__meta`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-stage-top`, `--ik-stage-bottom` | stage gradient |
| `--ik-cover` | cover size |
| `--ik-text`, `--ik-sub` | title and subtitle colours |
| `--ik-chrome` | title strip colour |
| `--ik-glow` | focus and selected glow |
| `--ik-flow-time` | speed of the glide |
| `--ik-width` | maximum width |

Slots: covers (swap SVG for `<img>`), the three data attributes, bar title. The script sets `--ik-x`, `--ik-rot`, `--ik-z` itself.

## Behaviour
The script gives each cover an offset from the current one and writes it to custom properties; CSS does the 3D transform and glide. Left/Right/Home/End on the stage, arrows, a click on a cover or a swipe all move it. Nothing is stored. With reduced motion covers jump instead of gliding. Reflections use `-webkit-box-reflect` where supported and are simply absent elsewhere.

## Accessibility
The stage is focusable with arrow-key control; arrows are buttons; the title is announced politely; off-centre covers are `aria-hidden` and the centre one has a text description.

## Remix ideas
- A wooden record-shop crate with sleeves tilted back and price stickers.
- A pastel "sticker book" cover-flow with chunky white borders and sparkles.
- A dark neon jukebox with a glowing selector bar under the centre cover.
