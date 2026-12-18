# Eye-separated link row
A gothic row of text links divided by small drawn eyes that blink and follow the pointer or the focused link.

## What it is
A navigation bar where each link is separated not by a pipe or a dot but by a little eye. Here the eyes are inline SVG: they blink every few seconds, and their irises slide toward the mouse (or toward whichever link has keyboard focus).

## Seen on
- [feelingmachine.moe](https://feelingmachine.moe/): a top row of plain links separated by an eye emoji. Ours is an original rebuild of the idea, with our own code and art, and the eyes are drawn rather than emoji.

## Anatomy
- `.ik-eye-separated-link-row` - root and page shell
- `__masthead`, `__sign`, `__title`, `__sub` - header
- `__nav`, `__list` - the nav landmark and its list
- `__link` - a link (current: `aria-current="page"`)
- `__sep`, `__eye` with `__lid`, `__iris`, `__pupil` - each decorative eye
- `__card`, `__fine` - sample content

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text`, `--ik-muted` | page colours |
| `--ik-accent` | hover, current link, glow |
| `--ik-line` | borders and eyelids |
| `--ik-iris`, `--ik-sclera`, `--ik-pupil` | eye colours |
| `--ik-head-font`, `--ik-body-font` | fonts |

Slots: link text and the number of links (add or remove a `__sep` between each pair).

## Behaviour
The script moves each eye's iris and pupil a few pixels toward the pointer (one animation frame per move) and toward the focused link on keyboard focus. Nothing is stored. Blinks are CSS, once every seven seconds per eye. With reduced motion there is no script work and no blinking.

## Accessibility
Eyes are `aria-hidden`; the list reads as plain links. Focus rings are thick. Blinking is a thin vertical squash a few times a minute, far under three flashes a second.

## Remix ideas
- Cats' eyes with slit pupils on a witchy greenhouse page.
- Tiny stars that twinkle instead of eyes, for a space log.
- Hearts that beat when hovered, for a kawaii fan page.
