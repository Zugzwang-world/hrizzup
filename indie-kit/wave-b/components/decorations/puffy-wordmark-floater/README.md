# Puffy wordmark with a floater
A marshmallow-puffy site-name logo in outlined pastel letters, with a little mascot floating above it and a shadow that breathes.

## What it is
A header logo for a soft, cute site, drawn entirely with text and CSS instead of a logo picture: each letter is a fat outlined pastel puff with a darker underside, tilted a little differently from its neighbours. A small round mascot floats above the word, and its shadow on the letters shrinks and grows as it rises and falls. Letters squish when you point at them, and the whole word squashes when pressed, like poking a marshmallow.

## Seen on
- [mishamallow.neocities.org](https://mishamallow.neocities.org): a floating character picture sits above the site's logo picture at the top of the home page. Ours is an original rebuild of that idea in CSS and inline SVG, with our own name, mascot and words.

## Anatomy
- `.ik-puffy-wordmark-floater`: the root, a centred column.
- `__floater`: the inline SVG mascot (`__f-body`, `__f-shine`, `__f-eye`, `__f-blush`, `__f-line`).
- `__shadow`: the soft ellipse under the mascot.
- `__link`: the home link that holds the word.
- `__letter`: one span per letter; colours and tilts cycle every three letters.
- `__tag`: the tagline pill.

## Customise
| Token | What it changes |
|---|---|
| `--ik-puff-a` | first letter colour, mascot body and tagline pill |
| `--ik-puff-b` | second letter colour and blush |
| `--ik-puff-c` | third letter colour and shine |
| `--ik-outline` | outlines, eyes, shadow and text |
| `--ik-accent` | letter underside and focus ring |
| `--ik-font` | rounded display font |
| `--ik-size` | letter size (the mascot scales with it) |
| `--ik-bob-time` | one float of the mascot |
| `--ik-squish-time` | how fast letters squish and spring back |

Content slots: the site name (one `__letter` span per letter), the link's `aria-label`, the mascot drawing and the tagline.

## Behaviour
No script. The mascot bobs and its shadow breathes in CSS; letters squish on hover, the whole word lifts on hover or keyboard focus and squashes while pressed. Nothing is stored. With reduced motion the mascot and shadow stay still and the letters change without springing.

## Accessibility
One real link with a clear `aria-label`, so screen readers hear the name once instead of letter by letter; the letters and the mascot are hidden from them; focus shows a thick dashed ring; the tagline is dark text on cream, well over 4.5:1.

## Remix ideas
- "Make the letters glossy jelly sweets in lime, cherry and grape with a white shine streak, and swap the mascot for a floating gummy bear-shaped blob."
- "Do a gothic version: black letters with a blood-red underside and a tiny bat floating above instead of the puff creature."
- "Turn it into a winter logo: icy blue letters with snow caps along the top and a floating snowball mascot wearing earmuffs."
