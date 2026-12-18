# Best-viewed note that measures you
Bevelled best-viewed-at plaque with a little LCD that measures the visitor's window and gives a cheeky verdict.

## What it is
The old "best viewed at 1024×768" line, made honest: the plaque shows the size you built the site on, and a small green readout measures the visitor's own window and tells them how it compares ("roomier than mine. show-off."). It sits well on a splash page under the small print, or in a footer.

## Seen on
- [compulsivecomputer.net](https://compulsivecomputer.net): an entrance page whose small print names the owner's own screen size and browser and promises phones work too. This turns that note into a live readout; the words and look are our own.

## Anatomy
- `.ik-best-viewed-screen-check`: the bevelled plaque (an `aside`).
- `__label`: the "best viewed at" line.
- `__target`: the big size, with `__w` and `__h`.
- `__lcd`: the dark readout, holding `__you` (with `__size`, the measured window) and `__verdict`.
- `__small`: the small print line.
- Modifiers on the root: `--roomy`, `--close`, `--phone`, `--squished`, set by the script.

## Customise
| Token | What it changes |
|---|---|
| `--ik-plate` | plaque face colour |
| `--ik-plate-light` | bevel highlight edge |
| `--ik-plate-dark` | bevel shadow edge and drop shadow |
| `--ik-ink` | plaque text colour |
| `--ik-lcd-bg` | readout background |
| `--ik-lcd-ink` | readout text colour |
| `--ik-verdict-ok` | verdict colour when the window is fine |
| `--ik-verdict-meh` | verdict colour when the window is squished |
| `--ik-font` | plaque serif font |
| `--ik-mono` | monospace font for the size and readout |
| `--ik-size` | overall text size |

Content slots: the label line, your own screen size (`data-ik-width` and `data-ik-height` on the root, and the `__w` and `__h` text), the four verdict lines (in `script.js`) and the small print line.

## Behaviour
On load the script reads the window's inner size, writes it into the readout and picks a verdict: under 600 pixels wide is a phone, at least your size is roomy, within 15% of your width is close enough, anything else is squished. Resizing re-measures at most once every 150 milliseconds, and only when a resize happens; nothing runs otherwise. Nothing is stored.

## Accessibility
It is plain text in an `aside` labelled "Best viewed note". The verdict line is a polite live region, and its text changes only when the verdict itself changes, so dragging a window doesn't chatter. Nothing animates, so reduced motion needs no changes. All text passes 4.5:1.

## Remix ideas
- "Make it a tiny tape measure in yellow and black that pulls out to the visitor's width."
- "Turn it into a Y2K glossy sticker: chrome bevel, aqua readout, and the verdicts in sparkly lowercase."
- "Make it a handwritten sticky note where the verdict appears as a pencil scribble in the corner."
