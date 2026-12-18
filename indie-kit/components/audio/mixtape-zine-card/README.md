# Mixtape and zine card
A cut-and-paste card with a drawn cassette, side A and B tracklists, an outbound listen link and a flippable PDF zine thumbnail.

## What it is
A small release page for a hand-made mixtape and its companion zine. The cassette is pure CSS. Tracks are buttons: each plays a short synth sketch so the card feels alive, while the "listen at the track site" link points to wherever the real songs live. The PDF thumbnail has three pages you can flip through.

## Seen on
[lainzine.org](https://lainzine.org/): a mixtape image that links to a separate track site, and a thumbnail of a PDF issue. Ours is an original rebuild of the idea, with our own art, names and code.

## Anatomy
- `.ik-mixtape-zine-card` - root and tokens (`is-playing` while a sketch runs)
- `__title` - headline
- `__tape`, `__label`, `__window`, `__reel`, `__foot` - the cassette
- `__sides`, `__side`, `__tracks`, `__trk` - side picker and tracklist
- `__out` - link to the track site
- `__zine`, `__thumb`, `__page`, `__cap` - the PDF preview with its caption and download link
- `__note` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font`, `--ik-hand-font` | the three typefaces |
| `--ik-paper`, `--ik-ink` | card and ink |
| `--ik-hot` | accent colour |
| `--ik-tape`, `--ik-label`, `--ik-reel` | cassette parts |

Slots: headline, label scrawl, the SIDES list in script.js (title, root note, tempo), the PDF name and size, the outside link.

## Behaviour
Choosing a side swaps the tracklist and stops playback. Clicking a track plays a looping synth sketch (a wobbling triangle wave) and spins the reels; clicking it again stops. The thumbnail cycles its pages on click. Audio also stops when the tab is hidden. Nothing is stored.

## Accessibility
All interactions are real buttons or links with visible focus. The page count and the playing track are announced through a status line. Reduced motion stops the reels.

## Remix ideas
- A vinyl sleeve version: a 12 inch record peeking out of a printed cover.
- Neon 80s cassette with chrome lettering and a grid sunset.
- A library index card for each track with a stamped due date.
