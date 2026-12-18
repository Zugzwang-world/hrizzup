# Mossy monitor mascot
A frog mascot on a mossy stone beside an overgrown green-screen monitor that types out the webmaster's notes, with prev and next.

## What it is
A "webmaster says" box in the form of a mascot and an old computer overgrown with moss. The monitor shows short notes about the site, typed out one letter at a time.

## Seen on
[webforests.neocities.org](https://webforests.neocities.org/home): a mascot image sits beside a mossy computer screen by the welcome. Ours is an original rebuild of the idea, with our own frog, moss and copy.

## Anatomy
- `.ik-mossy-monitor-mascot` - root, a wrapping flex row
- `__mascot` - Pip: inline SVG (`__rock`, `__rockmoss`, two `__pupil` eyes, a toadstool) and the tilted `__name` tag
- `__monitor` - `__bezel` (with `__brand` badge, `__led` power light, three `__moss` blobs, `__fern`), `__stand`, `__controls` (`__btn` prev and next)
- `__screen` - `__head` (prompt line and `__count`), `__text` (the live note), hidden `__notes` list (the source of every note), `__status` bar with `__dots`, `__scan` scanlines

## Customise
| Token | Controls |
|---|---|
| `--ik-case`, `--ik-case-dark` | monitor plastic and stand |
| `--ik-moss`, `--ik-moss-light` | moss, fern, buttons, power light |
| `--ik-screen`, `--ik-screen-text` | screen colours and the inverted status bar |
| `--ik-ink` | outlines, button text, hard shadows |
| `--ik-label` | name tag, button hover, focus ring |
| `--ik-stone` | the stone Pip sits on |
| `--ik-font` | font |
| `--ik-type-time` | delay per typed letter (`28ms`; seconds work too) |

Slots: the notes (one `<li>` each in `__notes`), the mascot SVG and name tag, the prompt line, the status bar text, the monitor badge.

## Behaviour
The first note is shown whole on load. Prev and next wrap around the notes, type the new one onto the screen at `--ik-type-time` per letter, and update the counter and the little square dots. Pip's pupils follow the pointer, updated at most once a frame. Nothing is stored. With reduced motion each note appears whole, the eyes stay still and the bobbing, cursor blink and button press shift stop.

## Accessibility
Text is a polite live region; buttons are native with a visible focus ring; the scanlines and moss are decorative; high contrast green on near-black.

## Remix ideas
- A rusty amber-screen terminal with a robot mascot instead of moss and a frog.
- A pastel plastic monitor with sticker decals and a cat mascot.
- Mushrooms and glowing spores growing on the case for a dreamcore look.
