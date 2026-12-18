# Scrapbook blinkie wall (home page)
A whimsical, kawaii scrapbook home page with a draggable tape-and-stamps collage and a dense wall of animated 150x20 blinkies.

## What it is
A starter home page for a sweet, cluttered personal site. The pockets section is a little sticker board: drag things around, or focus one and use the arrow keys. All words and art are invented.

## Seen on
[fairygore.neocities.org](https://fairygore.neocities.org): borrows its structure and mood only (a star-and-bow title, a bio, a now-playing box, a collage of tape, stamps and stickers, a blinkie wall, a don't-steal footer). Nothing is copied.

## Anatomy
1. `__header` - decorated title with star and bow (`decorated-unicode-headings`)
2. `__welcome` - welcome and bio list
3. `__nowplaying` - track card (`now-playing-card`)
4. `__pockets` - tape strips, a drawing, stamps and stickers (`washi-tape-strips`, `stamps-99x56-set`)
5. `__blinkies` - 25 animated banners (`blinkies-150x20-set`)
6. `__footer` - don't-steal note, age range and badges (`site-badges-made-with`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | paper and box colours |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, pink and mint |
| `--ik-border` | dashed edges |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-tape-a`, `--ik-tape-b` | washi tape colours |
| `--ik-flash-speed` | blinkie flash cycle |

A blinkie is one anchor with a pattern class (`--holo`, `--flash`, `--stripe`, `--glitter`, `--night`, `--plain`) and a colour class (`--pink`, `--lilac`, `--mint`, `--sky`, `--butter`).

## Behaviour
The "now playing" card is a pretend player (no sound): play, pause and next favourite change the track, a clock and a spinning disc. Stamps and stickers drag with a pointer or move with arrow keys (Shift for bigger steps); "tidy up" returns them home. Nothing is stored. Reduced motion stops every blinkie, the disc and the bars.

## Accessibility
Real buttons and links, draggable pieces focusable with labels, no flash faster than one switch every 0.8 seconds, text kept dark on pastel banners.

## Remix ideas
- A goth version: black paper, red tape and bat stickers.
- Make the blinkies a webring: each one becomes a link to a friend's site.
- Swap the collage for a polaroid wall with captions you can edit.
