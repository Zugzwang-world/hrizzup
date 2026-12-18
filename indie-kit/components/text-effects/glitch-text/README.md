# Glitch text
RGB-split headline that glitches in a short burst every few seconds and goes wild on hover or focus.

## What it is
Two copies of the headline, tinted cyan and magenta, sit over the real text and jump sideways in sliced bands. The burst is brief and sparse, so it reads as a glitch, not a strobe. The demo is a corrupted tape label on a CRT for an invented static-music cassette, with a VHS-style status row and a tracklist. At rest the title keeps a one-pixel colour fringe so it never looks plain.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-glitch-text` - root, tokens, terminal panel
- `__bar` - title strip
- `__title` - the headline; its `data-text` must repeat its text because `::before` and `::after` draw the split copies
- `__meta`, `__stat` - VHS-style status row (REC, TRACKING, SIDE)
- `__tracks` - ordered tracklist, durations in a `span`
- `__line`, `__line--dim` - supporting text

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-bg`, `--ik-border` | panel and frame |
| `--ik-text` | headline colour |
| `--ik-split-a`, `--ik-split-b` | the two split colours |
| `--ik-dim` | quiet text colour |
| `--ik-shift` | how far the copies jump |
| `--ik-cycle` | time between bursts |
| `--ik-size` | headline size |

Slots: the headline and its `data-text`, bar text, status values, tracklist, body lines.

## Behaviour
No JavaScript. Keyframes show the split copies for roughly the last sixth of each cycle. Hover or focus on the title swaps in a once-a-second hold-glitch (two states per second). Reduced motion removes all animation and leaves a still colour fringe.

## Accessibility
The headline is real text; pseudo-element copies are decorative. The colour copies appear once per burst (under one flash a second); only their position jitters inside the burst. The title is focusable so keyboard users can trigger the same effect as hover.

## Remix ideas
- A pink and teal "broken VHS" tracking glitch for a vaporwave page.
- Pixel-font glitch with chunky 8px shifts for an arcade game over screen.
- A subtle one-colour shift only on a nav link's hover.
