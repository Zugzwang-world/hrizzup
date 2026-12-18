# Caution tape gate
A yellow-and-black entrance page: a welcome sticker, two scrolling lines of caution tape, bulleted warnings and a big ENTER WEBSITE link.

## What it is
A splash page in the spirit of a roadworks barrier. Tape runs across the top and bottom in opposite directions while a short list of warnings sits between them, ending in one large enter link.

## Seen on
- [underwhite.neocities.org](https://underwhite.neocities.org/): a welcome animation, two repeated lines of caution tape, bulleted warnings and an ENTER WEBSITE link.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-caution-tape-gate` - root
- `__tape--top`, `__tape--bottom` - striped bands with a scrolling word strip inside
- `__body` - centred column
- `__welcome` (`__hand`, `__wave`) - the tilted sticker
- `__title`, `__lede`, `__list` - heading, line and warnings
- `__enter` - the link; `__counter` - a small local tally

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | fonts |
| `--ik-yellow`, `--ik-black` | tape colours |
| `--ik-concrete`, `--ik-ink` | page background and text |
| `--ik-red` | sticker and button shadow |
| `--ik-stripe` | stripe width |
| `--ik-scroll-time` | tape scroll speed |

Slots: the tape word (repeat it enough to be wider than the screen), welcome text, warnings, enter label.

## Behaviour
The tape word strip slides by half its own width in a loop, the top one one way and the bottom the other. The demo's ENTER link is intercepted and bumps a counter saved in `localStorage` under `ik:caution-tape-gate`; a real site would simply navigate. Reduced motion stops the tape and the waving hand.

## Accessibility
Decoration is hidden from assistive tech. The warnings are a list, the link is a real anchor with a strong focus ring, and motion stops under reduced motion.

## Remix ideas
- Pink "wet paint" tape with a pastel hazard list for a kawaii crafts site.
- Police-line blue-and-white tape for a mystery fan page.
- Hazard tape in neon green and black for a cyber zine.
