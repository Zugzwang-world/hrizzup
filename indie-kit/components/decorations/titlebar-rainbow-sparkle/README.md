# Title bar rainbow sparkle
A striped diary window whose title wears a turning rainbow sparkle, with a close box that really closes it.

## What it is
A header title treated like a window title bar: stripes, a close box on the left, a zoom box on the right and, beside the title, a four-point rainbow star that turns and shifts colour with two smaller stars twinkling near it. The close box shrinks the window away and leaves a "diary.txt" icon you can press to bring it back.

## Seen on
[plasticdino.net](https://plasticdino.net/) puts a rainbow sparkle animation beside its header title along with a tiny faux window-close control. This is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-titlebar-rainbow-sparkle` - root and tokens
- `__window` - the diary window; `__bar`, `__close`, `__zoom` make up its title bar
- `__title`, `__text` - the heading and its label
- `__spark`, `__big`, `__mini` - the SVG sparkle and its twinkles
- `__body`, `__stamp`, `__list`, `__mood` - the content
- `__icon`, `__page`, `__hint` - the desktop icon and the status line

## Customise
| Token | Controls |
|---|---|
| `--ik-win`, `--ik-ink`, `--ik-edge` | window face, text and outline |
| `--ik-bar-a`, `--ik-bar-b` | title bar stripes |
| `--ik-accent` | highlight and focus ring |
| `--ik-font`, `--ik-mono` | body and label fonts |
| `--ik-spark-size` | sparkle size (28px to 70px) |
| `--ik-spin` | one sparkle turn (3s to 12s) |

Slots: the title text, diary body, hint lines in `script.js`. The gradient stops live in the SVG.

## Behaviour
Closing shrinks the window, hides it from assistive tech and reveals the icon (focus moves to it). Opening reverses this. Nothing is stored. With reduced motion the sparkle sits still and the window just fades.

## Accessibility
Close and reopen are real buttons; focus follows the action. The sparkle is hidden from screen readers. The title text sits on a solid label so it stays readable over the stripes.

## Remix ideas
- A pixel-art sparkle gif look using `steps()` and a limited palette.
- A Mac-style window in cream and black with a bubble-letter title.
- Put the sparkle on a site's logo instead of a window title.
