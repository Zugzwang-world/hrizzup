# Lowercase twin link lists
Two big bold lowercase labelled bullet lists, rooms inside the site and doors elsewhere, with a find box and a you-are-here mark.

## What it is
A link directory with no boxes or icons: just two columns of plain bullets under heavy lowercase labels, split by a single rule. The left list is the site's own sections, the right is off-site profiles and guestbooks. A small find field dims links that do not match.

## Seen on
[abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/): two bold lowercase labelled bullet lists of internal sections and off-site profiles. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-lowercase-twin-link-lists` - root `nav`, tokens, `data-ik-current`
- `__head`, `__title`, `__intro`, `__find`, `__input` - heading block and filter
- `__cols` and `__col` - the two columns; `__label` and `__list` inside each
- `a[aria-current="page"]` - the current door; `li.is-dim` - filtered out
- `__foot` - status line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-rule` | paper, text, rules |
| `--ik-mark` | bullets, current mark, focus ring |
| `--ik-label-size`, `--ik-link-size` | type scale |

Slots: title, intro, labels, links (`data-ik-name` on each anchor), `data-ik-current`.

## Behaviour
Clicking a link marks it as current (demo links use `href="#"`). Typing in the find box dims non-matching links. Nothing is stored. Reduced motion removes the dim fade.

## Accessibility
Landmark `nav`, labelled lists, `aria-current`, a polite live status line and visible focus rings.

## Remix ideas
- Typewriter ribbon colours with red and black labels.
- Chalkboard version with hand-drawn underlines.
- Three columns for a big archive: writing, art and elsewhere.
