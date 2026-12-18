# Photo booth strip
A vintage photo booth with a countdown, a flash and a four-picture strip that develops one frame at a time.

## What it is
A booth on the left (sign, curtain, lens, big red button) and a hanging strip of four silly portraits of two invented friends on the right. Pressing the button re-shoots the strip: 3, 2, 1, flash, next pose, in a fresh random order.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-photobooth-strip` - root with tokens and `data-ik-countdown` (seconds per shot)
- `__booth` with `__sign`, `__curtain`, `__lens`, `__count`, `__flash`, `__go`, `__note`
- `__hang` with `__strip` > `__frame` (one SVG each) and `__date`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-curtain`, `--ik-curtain-dark` | curtain stripes |
| `--ik-sign` | marquee sign |
| `--ik-paper`, `--ik-ink` | strip paper and text |
| `--ik-flash` | flash colour |
| `--ik-width` | maximum width |

Slots: the four frames (swap SVGs for real `<img>` photos), sign text, date line, note, `data-ik-countdown`.

## Behaviour
On press, the frames hide, shuffle, and reappear one at a time after a countdown with a flash. The flash fires once every few seconds, never faster. The button is disabled while shooting and focus returns to it. Nothing is stored. With reduced motion the countdown is quicker and there is no flash.

## Accessibility
One real button; the countdown is a live status; each picture has a text description. The flash is brief and rare, and is skipped under reduced motion.

## Remix ideas
- A pastel kawaii booth with sticker frames and heart borders on each shot.
- A mall arcade booth in neon with a strip that prints out and slides down.
- A black-and-white film noir strip with a typed caption under each frame.
