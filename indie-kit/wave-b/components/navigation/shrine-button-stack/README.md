# Shrine button stack
Vertical stack of pastel shrine buttons with scalloped tops, stitched edges, icon bubbles and NEW tags, used as a site's main menu.

## What it is
The "or visit one of my shrines" menu from shrine-heavy personal sites: instead of a nav bar, the home page offers a tall column of big pastel buttons, one per themed shrine. Each button here is drawn in CSS: a scalloped top edge, faint stitch stripes, an inset light border, a dashed icon bubble, a name and a one-line caption, plus an optional NEW or UPDATED tag.

## Seen on
- [fairytrash.neocities.org](https://fairytrash.neocities.org): its home page lists its shrines as a vertical column of pastel image buttons under a short invitation line. Our buttons, names and art are new.

## Anatomy
- `.ik-shrine-button-stack`: the nav card.
- `__intro`: the invitation line.
- `__list`: the stacked list.
- `__btn` with `__btn--mint`, `--lilac`, `--pink`, `--butter`, `--sky`: one shrine button.
- `__icon`: the dashed icon bubble (a Unicode glyph).
- `__text`, `__name`, `__note`: the label block.
- `__tag`: optional tilted NEW / UPDATED tag.

## Customise
| Token | What it sets |
|---|---|
| `--ik-ink` | text colour |
| `--ik-edge` | borders and hard shadows |
| `--ik-light` | card face, scallops, stitching and label backs |
| `--ik-pink` | pink button colour |
| `--ik-mint` | mint button colour |
| `--ik-lilac` | lilac button colour |
| `--ik-butter` | butter button colour |
| `--ik-sky` | sky button colour |
| `--ik-tag` | NEW / UPDATED tag colour |
| `--ik-font` | caption font |
| `--ik-name-font` | intro and shrine name font |
| `--ik-speed` | hover lift and shine speed |

Slots: the intro line; per button the name, caption, icon glyph, colour modifier and an optional tag. Add or remove `<li>` rows freely.

## Behaviour
No script and nothing stored. On hover or keyboard focus a button lifts, tilts a touch and a shine sweeps across it. With reduced motion the lift happens instantly and the shine sweep has no transition.

## Accessibility
A `nav` with a label, holding a plain list of real links in reading order; each link reads as its name and caption. Icons are `aria-hidden`. Focus shows a dashed ring. Dark plum text sits on light label backs, above 4.5:1.

## Remix ideas
- "Make the buttons look like little shop fronts with striped awnings and a hanging OPEN sign."
- "Turn it into a spooky crypt menu: tombstone-shaped buttons in grey and moss green with candle icons."
- "Lay the stack out as a two-column grid of square stickers on wide screens, one column on phones."
