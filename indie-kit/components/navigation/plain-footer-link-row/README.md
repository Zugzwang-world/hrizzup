# Plain footer link row
A page with no top menu: a single quiet row of plain text links at the bottom, under a ruled line, with the current page marked.

## What it is
The least navigation you can have and still have navigation. The page is a journal entry; at its foot, below a thin rule, six lowercase links sit in one centred row. The current section is bold and underlined rather than blue.

## Seen on
- [caehdus.neocities.org](https://caehdus.neocities.org/): no nav bar, just one row of text links at the bottom of the page.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-plain-footer-link-row` - root, a flex column so the footer sticks to the bottom of the sheet
- `__page` - the article; `__kicker`, `__title`, `__lede`, `__sub`, `__list`, `__quiet`
- `__foot` - the footer; `__nav` and `__link` - the links; `__small` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | typeface and base size |
| `--ik-paper`, `--ik-ink`, `--ik-muted` | page and text colours |
| `--ik-link`, `--ik-visited` | link colours |
| `--ik-rule` | footer line and quote bar |
| `--ik-gap` | space between links |

Slots: the entry, the six links, the small print.

## Behaviour
No script and no animation. Visited links change colour like old-fashioned links do. The row wraps onto more lines on narrow screens.

## Accessibility
Links are real anchors in a labelled `nav`; the current page uses `aria-current` and a non-colour cue (bold with an underline bar). Contrast is high. Footer position at the end of the page means keyboard users reach it last, so add a skip link if the page grows long.

## Remix ideas
- Monospace terminal page with the links as `[about] [journal]` in green.
- A pastel diary with heart separators between links.
- A newspaper-style foot with small caps and a double rule.
