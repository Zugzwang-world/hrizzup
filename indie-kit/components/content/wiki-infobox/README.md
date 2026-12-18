# Wiki infobox
An encyclopedia-style fact box that floats beside the article text, with collapsible groups and a unit switch.

## What it is
The little grey summary box found on the right of wiki articles: a title bar, a picture and caption, labelled rows, and groups that fold away. Good for a "facts about my band / pet / town" panel.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-wiki-infobox` - root: the whole article, with tokens
- `__heading`, `__tagline`, `__text`, `__sub`, `__toc` - the surrounding article
- `__box` - the floated infobox: `__name`, `__pic`, `__caption`, `__table`
- `__group` with `__toggle` and an inner table (`__table--inner`)
- `__units` and `__unit` - the metric/imperial switch

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-ink` | article paper and text |
| `--ik-link` | link colour |
| `--ik-box-bg`, `--ik-box-border` | infobox surface and outline |
| `--ik-head-bg` | title and group header tint |
| `--ik-row-line` | row separators |
| `--ik-font`, `--ik-serif` | body and heading fonts |

Slots: the SVG picture, rows (`<th>` label, `<td>` value), groups, article paragraphs. Values wrapped in `data-ik-m` (metres) or `data-ik-c` (Celsius) convert when units change.

## Behaviour
Group headers fold and unfold their tables. The unit button converts marked values between metric and imperial. Nothing is stored. The chevron turn is a short transition, disabled under reduced motion. Below 520px the box drops above the text at full width.

## Accessibility
Toggles are buttons with `aria-expanded` and `aria-controls`; the unit switch uses `aria-pressed`; tables use proper row headers; the picture has a text alternative.

## Remix ideas
- A dark-mode "fandom wiki" skin with neon-purple header bars.
- A field-guide creature stat card with chunky borders and type badges.
- A parchment "field notes" box with torn edges and handwritten values.
