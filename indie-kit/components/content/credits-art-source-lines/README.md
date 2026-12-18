# Art credits with source lines
A gallery wall of four framed drawings, each with an italic 'Source:' line, and a detail strip with the full credit when you pick one.

## What it is
A picture-credits page done the friendly way: each drawing hangs in a frame with its credit written underneath in italics, so nobody's work is anonymous. Selecting a frame shows the longer credit, such as permission notes or edits made.

## Seen on
- [altalenae.neocities.org](https://altalenae.neocities.org/): pairs each drawing with an italic 'Source' line crediting the artwork. Ours is an original rebuild of the idea, with our own drawings and words.

## Anatomy
- `.ik-credits-art-source-lines` - root and tokens
- `__title`, `__intro` - heading and note
- `__wall` and `__item` - the grid
- `__frame` - a button holding an inline SVG drawing (`__sr` is its hidden spoken label)
- `__source` - the italic Source line
- `__detail` - the full credit

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-wall` | wall colour |
| `--ik-ink` | text |
| `--ik-frame`, `--ik-frame-light` | frame wood and inner line |
| `--ik-mat` | mount colour |
| `--ik-accent` | heading and selected frame |
| `--ik-gap` | space between frames |

Slots: heading, intro, each SVG drawing, source lines and `data-extra` credits.

## Behaviour
Pressing a frame highlights it and writes its credit into the detail strip; pressing again clears it. Nothing is stored. Reduced motion removes the hover and lift.

## Accessibility
Frames are real buttons with `aria-pressed` and a hidden text label describing the picture. The credit text is a polite live region.

## Remix ideas
- A film-still strip with sprocket holes and a credit on each frame.
- A sticker-sheet layout where each sticker's source is on its backing paper.
- A museum catalogue list with numbered plates and small-caps credits.
