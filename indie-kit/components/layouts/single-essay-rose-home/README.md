# Single essay rose home
A home page that is one short essay: heading, a drawn rose beside the text, and a closing line on a cream page.

## What it is
No sidebar, no widgets: the home page is the latest essay, laid on a cream sheet with a double-ruled edge. A hand-drawn SVG rose sits beside the first paragraphs, which open with a drop cap. A tiny masthead and a footer link to older letters.

## Seen on
- [sadgrl.online](https://sadgrl.online/): the home page is a single essay with a heading, a rose image and a closing line.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-single-essay-rose-home` - page shell and tokens
- `__mast` / `__mastlink` - masthead links
- `__essay` with `__title`, `__byline`, `__cols`, `__rose` (SVG), `__text`, `__close`
- `__foot` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-bg`, `--ik-paper` | page and sheet |
| `--ik-ink`, `--ik-muted`, `--ik-accent` | text colours |
| `--ik-rule` | rules and edge |
| `--ik-measure` | reading width |
| `--ik-sway-time` | rose sway |

Slots: all the text, and the rose (replace the SVG with any picture).

## Behaviour
Pure CSS: the bloom sways very slowly. No script, nothing stored. At 320px the rose stacks above the text.

## Accessibility
Single `h1`, comfortable measure, high contrast, the rose labelled with a description. Reduced motion stops the sway.

## Remix ideas
- Swap the rose for a pressed-fern drawing on a green page.
- Dark mode with a candle-lit sheet and a moth instead of a rose.
- Add marginal footnotes in a narrow right-hand column.
