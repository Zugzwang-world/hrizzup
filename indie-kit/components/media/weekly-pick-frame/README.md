# Weekly pick frame
A framed featured picture for the current week with a brass plate and arrows that walk back through earlier weeks.

## What it is
A "image of the week" corner for a home page. The newest pick hangs in a wooden frame with a mat; small arrows step back through earlier weeks. The four demo pictures are drawn in inline SVG.

## Seen on
- [alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org/main/main.html): a small section on the main page featuring one image each week.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-weekly-pick-frame` - root
- `__head` - eyebrow and title
- `__wall` - grid of `__prev`, `__frame` and `__next`
- `__frame` holds `__mat` with one `__slide` per week (`data-ik-week`, `data-ik-title`, `data-ik-note`) and a brass `__plate` (`__week`, `__name`)
- `__note` - caption line, `__dots` - position marker
- two decorative fridge magnets drawn with `__frame::before` and `::after` (no markup, no motion)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-ink` | text |
| `--ik-wall` | panel background |
| `--ik-frame`, `--ik-frame-light` | wood frame |
| `--ik-mat` | mat |
| `--ik-brass`, `--ik-brass-dark` | plate and button trim |
| `--ik-fade-time` | fade length |

Slots: add or remove `__slide` blocks (newest first); put an `img` or SVG inside.

## Behaviour
Shows the first slide; Earlier and Later move through the list and disable at the ends. Left and right arrow keys also work once focus is inside. Nothing is stored. Reduced motion removes the fade.

## Accessibility
Labelled buttons, picture descriptions, a polite caption update, visible focus.

## Remix ideas
- A pixel-art monitor bezel instead of a wooden frame.
- A polaroid on a fridge with magnets and handwritten dates.
- A museum wall label in white-on-black with a spotlight.
