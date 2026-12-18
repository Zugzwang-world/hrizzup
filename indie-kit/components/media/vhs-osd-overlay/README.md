# VHS on-screen display
A home-video frame with camcorder timestamp, PLAY/PAUSE/FF/REW display, a sweeping tracking band and working deck buttons.

## What it is
A video slot that looks like a worn family tape: blue-tinted picture, scanlines, a blinking REC light, a yellow date stamp that really counts, and a tape counter. The deck buttons change the display and the picture wobble, and a tracking button makes the band fatter.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-vhs-osd-overlay` - root with tokens, `data-ik-start` (date and time of the tape) and `data-ik-length` (seconds)
- `__screen` with `__picture` (inline SVG), `__tint`, `__band` (tracking), `__lines` (scanlines)
- `__mode`, `__rec`, `__stamp` (`__date`, `__clock`), `__counter`, `__label`, `__blue` (stopped screen)
- `__deck` with `__btn` buttons (`data-mode`) and `__btn--track`; `__tape` caption

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | OSD and button font |
| `--ik-osd`, `--ik-osd-shadow` | on-screen text and its offset shadow |
| `--ik-rec` | record light colour |
| `--ik-tint` | colour cast over the picture |
| `--ik-width` | maximum width |
| `--ik-deck`, `--ik-deck-text` | deck button colours |
| `--ik-sweep-time` | how long the tracking band takes to cross |

Slots: the picture (swap the SVG for a `<video>`), the start date, the tape length, the caption.

## Behaviour
A 250 ms timer moves the tape position at 1x, 12x forward or back, or not at all, and rewrites the date, clock and counter. It stops advancing while the tab is hidden. Stop shows a blue screen and rewinds to zero. Nothing is stored. With reduced motion the band is parked and the timer ticks once a second.

## Accessibility
Deck controls are real buttons with `aria-pressed`; the mode text is announced politely; the picture has a text description. The REC dot blinks about once every 1.6 seconds and is hidden from assistive tech. The band sweep stops under reduced motion.

## Remix ideas
- A green night-vision security camera with a camera name and a battery icon.
- A VHS-C camcorder viewfinder with a battery bar and a "low light" warning.
- A late-night public-access channel with a ticker line across the bottom.
