# Art gallery wall
Five differently framed pictures on a gallery wall, each with a museum placard, a moving spotlight and an artist's note on demand.

## What it is
A tiny museum room: deep teal wall, gilt, black, wood and white frames of mixed sizes, placards with title, artist, year and medium, and a bench-and-guide strip at the bottom. Pick a frame to read what the artist said about it.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [daliwali.neocities.org](https://daliwali.neocities.org/) - Art section of about twenty-one thumbnails each with a title.
- [feelingmachine.moe](https://feelingmachine.moe/) - Gallery and archive of commissions and personal work.
- [koy.fish](https://koy.fish/) - Sections for stylized banners and rendered illustrations.

## Anatomy
- `.ik-art-gallery-wall` - root with tokens
- `__spot` - the spotlight layer; `__sign` - the gallery name
- `__row` > `__piece` (modifiers `--gilt`, `--black`, `--wood`, `--white`, `--tall`, `--wide`)
- `__frame` (button holding an SVG, with `data-note`) and `__plate` (placard)
- `__bench` and `__guide` - the audio-guide strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-wall`, `--ik-wall-dark` | wall gradient |
| `--ik-wainscot` | guide strip colour |
| `--ik-text` | sign and guide text |
| `--ik-plate`, `--ik-plate-ink` | placard paper and text |
| `--ik-spot` | spotlight colour |
| `--ik-width` | maximum width |

Per piece: `--ik-frame`, `--ik-frame-in`, `--ik-pad`, `--ik-w` (frame colour, inner edge, mat, width). Slots: pictures, placard text, `data-note`.

## Behaviour
The spotlight follows the pointer over the wall and jumps to a frame when it takes keyboard focus. Clicking a frame lifts it and shows its note in the guide; clicking again clears it. Nothing is stored. Reduced motion removes lifts and transitions.

## Accessibility
Frames are real buttons with `aria-pressed`; the guide is a polite live region; every picture has a text description; the spotlight is decorative and hidden from assistive tech.

## Remix ideas
- A salon-style hang of many tiny frames in a dusky rose room.
- A white-cube modern gallery with thin lines and numbered labels only.
- A children's fridge-door gallery with magnets and crayon labels.
