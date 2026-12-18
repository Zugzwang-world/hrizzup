# Neon glow sign
A glowing noodle-bar sign with one flaky letter and a wall switch that really turns it off.

## What it is
Layered text-shadows make a tube glow, a darker grey shows the unlit tubes, and one letter stutters every few seconds like a tired transformer. A checkbox is the wall switch: untick it and the sign goes dark.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [divergentrays.com](https://divergentrays.com/) - Welcome banner of a palm tree in an oval with flashing neon lettering in blue, green, red and warm white.

## Anatomy
- `.ik-neon-glow-sign` - root, tokens
- `__switch` - checkbox drawn as a cream toggle plate with a lever; must come before `__board`
- `__board` - black acrylic backing in a steel frame, with four `__bolt`s
- `__top` - holds `__bowl` (inline SVG noodle bowl in pink tubing) and `__arch` (script line)
- `__main`, `__sub` - the big word and the tagline
- `__flick` - wrap any letter to make it flicker
- `__panel` - holds `__label` (for the switch) and `__note` (a joke line)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-main-font`, `--ik-script-font` | small, big and script fonts |
| `--ik-tube-a`, `--ik-tube-b` | pink and cyan tube colours |
| `--ik-tube-off` | unlit tube colour |
| `--ik-board`, `--ik-board-edge` | sign backing and frame |
| `--ik-glow` | overall brightness, 0 to 1 |
| `--ik-flicker` | time between stutters |
| `--ik-size` | main word size |
| `--ik-plate` | wall switch plate colour |

Slots: script line, main word, which letter flickers, tagline, the bowl pictogram (any stroked SVG), switch label and note.

## Behaviour
No JavaScript. `:checked` on the switch lights the tubes with stacked text-shadows, the bowl with stacked drop-shadows and the wall with a soft halo; the lever slides up when on; the flicker is two quick dips within a five-second loop, far below three a second. With reduced motion the flicker stops and fades are removed.

## Accessibility
Text is real text; unlit state is deliberately low contrast, but the sign starts lit and the switch is a labelled checkbox with focus ring. Lit text passes 4.5:1 on the dark board.

## Remix ideas
- A green and amber "MOTEL" sign with a missing letter.
- A pastel pink heart-shaped neon in a kawaii bedroom.
- A cyberpunk kanji-style sign built with invented glyphs.
