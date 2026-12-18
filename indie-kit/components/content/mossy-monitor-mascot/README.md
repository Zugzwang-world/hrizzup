# Mossy monitor mascot
A drawn frog mascot beside a moss-covered green-screen monitor that types out the webmaster's notes, with prev and next.

## What it is
A "webmaster says" box in the form of a mascot and an old computer overgrown with moss. The monitor shows short notes about the site, typed out one letter at a time.

## Seen on
[webforests.neocities.org](https://webforests.neocities.org/home): a mascot image sits beside a mossy computer screen by the welcome. Ours is an original rebuild of the idea, with our own frog, moss and copy.

## Anatomy
- `.ik-mossy-monitor-mascot` - root
- `__mascot` (`__name`, inline SVG with `__pupil` eyes) - Pip the frog
- `__monitor` - `__bezel`, `__screen` (`__head`, `__text`, `__scan`), `__moss` blobs, `__controls` (`__btn`, `__count`), `__stand`

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-dark` | monitor plastic |
| `--ik-moss`, `--ik-moss-light` | moss and buttons |
| `--ik-screen`, `--ik-screen-text` | screen colours |
| `--ik-font` | font |
| `--ik-type-time` | reserved for typing pace (the script types at about 28ms a letter) |

Slots: the notes (the `NOTES` array in script.js), the mascot SVG and name, the screen heading.

## Behaviour
Prev and next cycle the notes, which type onto the screen. Pip's pupils follow the pointer. Nothing is stored. With reduced motion the note appears whole, the eyes stay still and the bobbing and cursor blink stop.

## Accessibility
Text is a polite live region; buttons are native with a visible focus ring; the scanlines and moss are decorative; high contrast green on near-black.

## Remix ideas
- A rusty amber-screen terminal with a robot mascot instead of moss and a frog.
- A pastel plastic monitor with sticker decals and a cat mascot.
- Mushrooms and glowing spores growing on the case for a dreamcore look.
