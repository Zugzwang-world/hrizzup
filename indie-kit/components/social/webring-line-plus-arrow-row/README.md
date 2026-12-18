# Webring line plus arrow row
A webring that offers both a plain text line of previous, home, random and next links and a separate row of big glossy arrow buttons.

## What it is
Two ways to hop around the same ring: the old text line (`« previous | ring home | random | next »`) and, beneath it, a row of chunky glass arrow buttons with a pill showing who is on each side. A panel above shows the member you are "visiting" so the demo feels like real hopping.

## Seen on
- [purplehello98.neocities.org](https://purplehello98.neocities.org/): a text line of previous and next ring links next to a separate row of previous and next arrow buttons. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-webring-line-plus-arrow-row` - root; `data-ik-start` picks where you begin
- `__h` - ring name
- `__site`, `__sitename`, `__blurb`, `__count` - the visited member panel
- `__line` - the text link line
- `__arrows`, `__arrow`, `__mid` - arrow buttons and the neighbour pill
- `__code` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink` | card and text |
| `--ik-hue` | accent hue (the script sets it per member) |
| `--ik-accent`, `--ik-accent-light` | accent and panel colours |
| `--ik-glass-top`, `--ik-glass-bottom` | arrow button gradient |
| `--ik-hop-time` | hop animation time |

Slots: the ring name and the `SITES` list (name, blurb, hue) in `script.js`. On a real site each link would carry the ring host's URL instead of `#`.

## Behaviour
Previous, next and random move through the member list and update the panel, the position count and the neighbour pill. Nothing is stored. With reduced motion the colour change and pop are removed.

## Accessibility
Text links and arrow buttons both have clear labels, focus rings and 4.5:1 contrast. The panel is announced politely when you hop.

## Remix ideas
- A pixel-art ring with 16-bit arrows and a ring "level" bar.
- A 90s beveled-grey ring with blinking "next" and a spinning GIF-style globe.
- A cottage-style ring where the arrows are wooden signposts.
