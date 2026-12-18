# Doodlez gallery lightbox
A neon arcade gallery of visitor doodles with a zoom viewer you can step through, plus a pad to draw and send your own.
## What it is
A wall of drawings sent in by "visitors": each is a small inline SVG scene. Click one to zoom it in a viewer with previous and next. A drawing pad lets you add your own, which is remembered in your browser.
## Seen on
- [howsoonisnow.org](https://howsoonisnow.org/): a doodlez gallery of visitor drawings. Ours is an original rebuild of the idea, with its own drawings and a viewer.
## Anatomy
- `.ik-doodlez-gallery-lightbox` - root
- `__head` (`__title`, `__sub`)
- `__grid` of `__tile` buttons (each holds an SVG or image and a `__cap`)
- `__add` with `__pad` canvas, `__swatch` pens and `__btn` buttons
- `__lightbox` with `__nav`, `__fig` (`__big`, `__fig-cap`) and `__close`
## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | panel colours |
| `--ik-text` | text |
| `--ik-neon`, `--ik-hot`, `--ik-yellow` | accents |
| `--ik-border` | frame |
| `--ik-font`, `--ik-display` | fonts |
| `--ik-tile-min` | thumbnail size (110px to 220px) |

Slots: add a doodle by copying a `<li>` and setting `data-name` and `data-by`; swap pen colours in the swatch buttons.
## Behaviour
Clicking a tile opens the viewer; arrows or buttons step; Escape closes and returns focus. Drawn doodles post to the gallery and the last four are kept as images in `localStorage` under `ik:doodlez-gallery-lightbox`. A real site would upload them to a server.
## Accessibility
The viewer is a modal dialog with labelled controls. Drawing needs a pointer; the rest is keyboard operable. Reduced motion removes the pop and hover tilt.
## Remix ideas
- A chalkboard version with white chalk pens and a wooden frame.
- A polaroid wall where each doodle hangs from tape.
- A pixel-art sprite wall with a fixed 16x16 drawing grid.
