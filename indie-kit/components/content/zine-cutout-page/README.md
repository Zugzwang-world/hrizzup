# Zine cutout page
Photocopied zine page with ransom-note title letters, taped scraps and a sticker you can drag or arrow-key around the board.

## What it is
A one-page collage in the spirit of a stapled, photocopied fanzine: mismatched cut-out letters spell the title, a how-to list, a halftone figure, a rant on black paper and a star-shaped sticker, all slightly crooked.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-zine-cutout-page` - root and tokens
- `__title` with lettered `<i>` cutouts (classes `a` to `d` pick the style)
- `__issue` - the byline strip
- `__board` holding `__piece` scraps (`--note`, `--photo`, `--rant`, `--star`), with `__tape` and `__img`
- `__foot`, `__shuffle`, `__reset` - hint and buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-paper`, `--ik-ink` | page and ink |
| `--ik-accent` | sticker and focus ring |
| `--ik-tape` | tape colour |
| `--ik-cut-a` to `--ik-cut-d` | title letter colours |

Slots: title letters, issue line, the text in each scrap, footer hint. Add a scrap by adding another `__piece` section.

## Behaviour
Scraps can be dragged with a mouse, finger or pen (limited to a nearby area), moved with the arrow keys, shuffled randomly, or tidied back. Positions are stored under `ik:zine-cutout-page`. Nothing else moves.

## Accessibility
The title is read as plain text; scraps are keyboard focusable with clear dashed focus rings; the buttons are native. Dragging is not required to read any content.

## Remix ideas
- A pink and cyan riot-grrrl version with lipstick-red tape.
- A newspaper clipping collage for a detective's pinboard with string.
- A cottagecore scrapbook with pressed flowers instead of ransom letters.
