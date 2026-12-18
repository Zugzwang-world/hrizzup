# Image hotspots
A picture with numbered pulsing dots; poke one to read a note about that spot.

## What it is
A painted bedroom with five hotspots. Each opens a speech card pinned beside the dot, and the same notes are listed below the picture, so nothing depends on pointing. Good for room tours, maps, labelled gear shots and "what is in this photo" pages.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [keymapsgb.neocities.org](https://keymapsgb.neocities.org/) - Great Britain image divided into squares; click a square to open its keymap.
- [blamensir.neocities.org](https://blamensir.neocities.org/) - Hover tip says hovering objects or text reveals more information.

## Anatomy
- `.ik-image-hotspots` - root, tokens
- `__picture` - the positioned box holding `__art` (inline SVG)
- `__dot` - one button per hotspot; `data-ik-x` and `data-ik-y` are percentages; `aria-controls` names the note
- `__tip` - the floating card, filled from the note
- `__notes` - an ordered list of the full notes (`li` ids match `aria-controls`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink`, `--ik-paper` | text and card paper |
| `--ik-border` | outlines and shadows |
| `--ik-dot`, `--ik-dot-text`, `--ik-dot-size` | hotspot colour, number colour, size |
| `--ik-tip-bg` | note card colour |
| `--ik-pulse-time` | how fast the rings pulse |

Slots: the picture, the dots' positions and the notes.

## Behaviour
Click or press a dot to open its card; click it again, press Escape or click elsewhere to close. Only one card is open at a time, and the card flips above the dot near the bottom and shifts away from side edges. The script copies the note text into the card. Nothing is stored. With reduced motion the rings stay still.

## Accessibility
Dots are real buttons with `aria-expanded`, `aria-controls` and a hidden text name. The notes list below the picture is always visible, so the information does not depend on hotspots.

## Remix ideas
- A treasure-map version with X marks instead of numbered dots.
- A circuit-board photo with tiny labelled chips and a green terminal card.
- A zine-style collage where the dots are hand-drawn stars and arrows.
