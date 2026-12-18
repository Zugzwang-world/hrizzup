# Pixel bitmap heading
Chunky pixel-font headings drawn from a built-in 5 x 7 bitmap, with no font files and no images.

## What it is
Each letter is a single tiny element whose `box-shadow` list paints one square per lit pixel, plus a darker shade pixel down and to the right for a pressed-in arcade look. Size is one variable (the pixel unit). The demo is an arcade attract screen with five sizes and four palettes, and a box where you can type your own heading.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [codecreature.neocities.org](https://codecreature.neocities.org/) - Leetspeak title styling in the page title.

## Anatomy
- `.ik-pixel-bitmap-heading` - root, holds the default pixel unit and colours
- `__pix` - any heading to convert; size modifiers `--huge`, `--mid`, `--small`, `--tiny`; palettes `--gold`, `--lime`, `--cyan`, `--pink`; `--live` marks the one tied to the input
- `__art`, `__word`, `__glyph` (and its inner `i`) - built by the script
- `__sr` - plain text for screen readers
- `__input` - optional box to type a heading

## Customise
| Token | Controls |
|---|---|
| `--ik-px` | size of one pixel; bigger value, bigger heading |
| `--ik-color` | face colour of the letters |
| `--ik-shade` | shade colour (down-right edge) |
| `--ik-font` | font of the surrounding text |
| `--ik-panel`, `--ik-panel-edge` | panel colours |
| `--ik-text` | body text colour |

Slots: the heading text. Supported characters: A-Z, 0-9 and `! ? . , - : ' +` (anything else shows a "?"). To add a glyph, add one 7-row string to `FONT` in `script.js`.

## Behaviour
On load the script replaces each `__pix` element's text with glyph elements, caching each glyph's shadow list. Typing in the input redraws the live heading. Hovering a glyph hops it up a pixel in two steps. Nothing is stored. With reduced motion the hop and the blinking "insert coin" stop.

## Accessibility
The original text is kept in a visually hidden span and the pixel art is `aria-hidden`, so screen readers read normal words. The input has a visible label and focus ring. Blinking is slow (under one flash per second).

## Remix ideas
- A green-on-black terminal banner using one colour and no shade.
- A cross-stitch sampler look: pastel squares with thin gaps between pixels.
- A scoreboard where the headings count up digit by digit.
