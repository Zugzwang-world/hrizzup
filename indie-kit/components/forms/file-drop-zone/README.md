# File drop zone
A dashed airmail-style hatch that accepts dragged or browsed files, lists them with pretend upload bars and lets you remove them.

## What it is
The "drop your files here" box for fan-art pages and zine submissions. It never sends anything: it reads each file's name and size and plays a fake progress bar so the pattern can be seen working. Replace the fake with your own upload code.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-file-drop-zone` - root form, `data-ik-max` and `data-ik-speed`
- `__hatch` - the drop target and keyboard button; `.is-over` while dragging
- `__stamp`, `__icon`, `__title`, `__hint` - decoration and instructions
- `__input` - the real hidden file input
- `__list` and `__item` - a row per file with `__badge`, `__name`, `__bar`/`__fill`, `__remove`
- `__status` - one-line summary; `__actions` and `__btn` - demo helpers

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-ink`, `--ik-card` | text/outline and row colours |
| `--ik-paper`, `--ik-paper-hot`, `--ik-edge` | hatch colours |
| `--ik-accent`, `--ik-ok`, `--ik-bar` | hot, success and progress colours |
| `--ik-hover-time` | hover transition |

Slots: titles, hint, stamp text, `data-ik-max`, `data-ik-speed`, and the sample files in `script.js`.

## Behaviour
Dropping, or choosing via the picker, adds rows up to the limit. Each row fills a bar over about a second and turns green. Remove deletes a row; "Empty the hatch" clears all and stops timers. Nothing is stored. Reduced motion completes rows instantly.

## Accessibility
Hatch is `role="button"` with `tabindex="0"`, Enter and Space open the picker, status text is in a live list, remove buttons have names with the file name.

## Remix ideas
- A Win95-style "Copying files..." dialog with flying paper animation.
- A black-and-neon cyber vault with a scanning line.
- A cottagecore seed packet slot where each file becomes a pressed flower.
