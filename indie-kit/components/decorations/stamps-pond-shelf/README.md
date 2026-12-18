# Pond shelf stamps (99x56)
Eight perforated fan stamps of frogs, newts and other damp creatures.

## What it is
A shelf of small collectable stamps in the classic 99 by 56 proportion, each a different creature drawn in inline SVG, with real punched edges. Visitors are meant to take one for their own site.

## Seen on
- [starry-knight.neocities.org](https://starry-knight.neocities.org/) - a collection of stamps and buttons about frogs and creature fandoms. Ours is an original rebuild of the idea: all art and names here are invented.

## Anatomy
- `.ik-stamps-pond-shelf` - one stamp (root, a link); carries the tokens
- `.ik-stamps-pond-shelf--tree`, `--axolotl`, `--snail`, `--newt`, `--tadpoles`, `--moth`, `--lily`, `--beetle` - the variants (each only labels the artwork)
- the inline `svg` inside is the 99x56 picture; `::before` draws the perforation

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | stamp paper |
| `--ik-hole` | perforation colour, set to the page colour behind |
| `--ik-hole-size` | perforation spacing |
| `--ik-width` | stamp width |
| `--ik-shadow`, `--ik-tilt` | shadow and resting tilt |
| `--ik-wiggle-time`, `--ik-focus` | hover wiggle and focus outline |

Slots: swap any SVG for your own 99x56 artwork, change the `aria-label` and the `href`.

## Behaviour
No script. Hover or keyboard focus wiggles a stamp. With reduced motion the stamp just grows slightly.

## Accessibility
Every stamp is a real link with a text label. Artwork is `aria-hidden`. Focus shows a dashed outline. Stamp text is dark on light or light on dark at high contrast.

## Remix ideas
- A gothic set of bats, candles and crows on black paper.
- Seaside stamps with postmark circles stamped over the corner.
- A swap-meet version where clicking a stamp copies its embed code.
