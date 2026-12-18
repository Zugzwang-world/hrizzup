# Default-HTML disclaimer list
Deliberately unstyled front-door notice: a small heading, a how-to-enter hint and a two-bullet disclaimer with one bold phrase.

## What it is
The quiet kind of warning: no box, no red, no icons. Just what the browser gives you by default, centred under a splash logo, so the words do all the work.

## Seen on
- [compulsivecomputer.net](https://compulsivecomputer.net): a small heading and a two-bullet disclaimer under the entrance page's welcome. Ours is an original rebuild of the idea, with our own text.

## Anatomy
- `.ik-default-html-disclaimer-list` - root section, holds the tokens
- `__head` - the small heading
- `__hint` - the line telling visitors how to go on
- `__items` - the bullet list; put the key phrase in `strong`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole notice |
| `--ik-text-color` | text colour |
| `--ik-head-size` | size of the small heading |
| `--ik-hint-style` | font style of the how-to-enter line |
| `--ik-strong-color` | colour of the bold phrase |
| `--ik-bullet` | bullet style of the list |

## Behaviour
Static markup and CSS only; nothing moves. The list sits centred as a block while its lines stay left-aligned, and long words wrap so nothing scrolls sideways on small phones.

## Accessibility
A real section labelled by its heading, a real list, and the key phrase in `strong`, so screen readers get the same structure sighted readers do. Default black on white reads well in any scheme you keep.

## Remix ideas
- Swap the bullets for little warning glyphs with `--ik-bullet`.
- Add a third item for a content note or a language warning.
- Pair it with a splash logo link so the notice is the last thing before entering.
