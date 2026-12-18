# Highlighter marker
Phrases swiped with a fluorescent marker stroke that draws itself in, on a revision page where you choose a pen and tap to highlight or erase.

## What it is
A stroke-style highlight made from one gradient background: slightly slanted, thicker at the bottom, with uneven rounded ends, like a real marker. Each highlighted phrase is an inline span with `role="button"` (a native button cannot wrap across lines), so the page is also a little tool: pick one of four pens and tap a phrase to mark it, tap it again with the same pen to unmark it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-highlighter-marker` - root, holds tokens and `data-ik-stagger`
- `__mark` - a highlightable phrase (inline span, `role="button"`, `tabindex="0"`); `data-ik-pen` is its starting colour; `aria-pressed` says whether it is marked
- `__tray`, `__pens`, `__pen` (`data-ik-pen`), `__clear` - the pen tray (optional)
- `__head`, `__chapter`, `__title`, `__cols`, `__p` - the page around it

## Customise
| Token | Controls |
|---|---|
| `--ik-yellow`, `--ik-pink`, `--ik-mint`, `--ik-blue` | the four ink colours (keep them translucent) |
| `--ik-draw` | how long a stroke takes to draw |
| `--ik-page`, `--ik-ink`, `--ik-rule` | page, text and rule colours |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the marked phrases and their starting pen, the title, the paragraphs, `data-ik-stagger` (milliseconds between strokes on load).

## Behaviour
On load the script draws the starting highlights one after another by flipping `aria-pressed`, which transitions the gradient's width. Pen buttons choose the ink; tapping a mark with the same ink removes it, with another ink recolours it; "clear all" removes them. Nothing is stored. With reduced motion strokes appear instantly.

## Accessibility
Pens are real buttons; marks are focusable spans with `role="button"` that answer Enter and Space; both use `aria-pressed`; marked text keeps dark ink on a translucent colour for contrast; unmarked phrases keep a dotted underline so they stay findable. Focus shows a thick outline.

## Remix ideas
- A neon text-marker look on a dark notebook, with glowing strokes.
- A library-book version with pencil underlines instead of highlighter.
- Reading list where each colour means a different category and a legend filters them.
