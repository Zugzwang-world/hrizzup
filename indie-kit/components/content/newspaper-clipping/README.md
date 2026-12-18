# Newspaper clipping
A taped-in scrap of old newspaper with masthead, big headline, columns, a halftone photo and a slider that ages the paper.

## What it is
The scrapbook way to show a story: a ragged-edged cutting at a slight angle with a drop cap and two justified columns. The "age of the paper" slider shifts the stock from fresh white to yellowed and fades the ink.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-newspaper-clipping` - root, tokens, and the `--ik-age` value (0 to 100) the script writes
- `__paper` - the torn cutting (a `clip-path` ragged edge) with two `__tape` strips
- `__mast` (`__flag`, `__dateline`), `__headline`, `__deck`, `__byline`
- `__cols` - the columns, holding a `__photo` figure (inline SVG with halftone dots) and paragraphs
- `__ctl` - the age control: `__label`, `__range`, `__out`

## Customise
| Token | Controls |
|---|---|
| `--ik-fresh`, `--ik-old` | paper at age 0 and at age 100 |
| `--ik-ink-fresh`, `--ik-ink-old` | ink at age 0 and 100 |
| `--ik-tape` | sticky tape colour |
| `--ik-serif`, `--ik-head-font` | body and headline fonts |
| `--ik-label` | slider label colour |

Slots: masthead name and dateline, headline, deck, byline, photo SVG, article paragraphs. `--ik-age` is written by the script (default 35 in the CSS).

## Behaviour
Moving the slider writes `--ik-age` on the root; paper, ink and photo tone are mixed from it with `color-mix`. Nothing is stored. The tilt is static, so reduced motion only removes the tilt.

## Accessibility
The slider has a visible label and a live-updating output; the photo has a text description. Ink on every paper tone stays above 4.5:1.

## Remix ideas
- A tabloid cutting with red headline bar and a bold sans masthead.
- A blue-ink mimeograph school newsletter with typewriter text.
- A glossy magazine tear-sheet with pull quote and page number in the corner.
