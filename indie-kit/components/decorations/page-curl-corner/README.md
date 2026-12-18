# Page curl corner
A diary page with a folded corner that peels on hover and turns to the next page.

## What it is
The page's bottom-right corner is cut away and a folded flap shows the back of the paper. Hover or focus the corner and it peels further; press it and the page peels right across, then the next entry appears.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-page-curl-corner` - root; owns the animated `--ik-fold` size and tokens
- `__sheet` - the paper, clipped by the fold
- `__page` - one entry each (`data-ik-page`); `__date`, `__title`, `__note`
- `__count` - "page x of y"
- `__hint` - a small handwritten "lift the corner" note that stays beside the fold (decorative, hidden from screen readers)
- `__curl` - the flap and the button in one

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-paper-line`, `--ik-accent` | the paper and its ruling |
| `--ik-ink` | text |
| `--ik-back`, `--ik-back-dark` | flap colours |
| `--ik-rest`, `--ik-hover`, `--ik-turn` | corner sizes |
| `--ik-shadow` | page shadow |
| `--ik-font` | handwriting |

Slots: add or remove `__page` articles; the counter updates itself.

## Behaviour
Clicking sets `data-ik-turning`, which grows the fold, then swaps the page and lets it relax. Pages wrap around. Nothing is stored. With reduced motion there is no peel, only an instant page change. The fold size is a registered custom property so it animates smoothly.

## Accessibility
A labelled button, a polite live counter, hidden pages truly hidden, high-contrast ink.

## Remix ideas
- A glossy magazine cover with a peel-back ad corner.
- A comic-book page with a dog-eared top corner.
- A sticker sheet with a peeling label that reveals a secret link.
