# Quilt of square buttons
A home page laid out as a five-by-three quilt of fifteen square patchwork buttons, one per seasonal subpage, with season filters.

## What it is
An index page that is itself a patchwork quilt. Each patch is a square CSS-drawn link to a themed subpage (snow, picnic, leaf-fall and so on). Filters light up one season at a time.

## Seen on
[artwork.neocities.org](https://artwork.neocities.org/): an index of fifteen square quilt-style image buttons linking to seasonal and themed pages. Ours is an original rebuild of the idea, with our own patterns and names.

## Anatomy
- `.ik-quilt-square-buttons` - root quilt with its border
- `__head` (`__title`, `__sub`) - heading
- `__filters` / `__filter` - season toggles
- `__grid` > `__cell` > `__patch` (`--p1` to `--p15` set each pattern; children `__stitch`, `__name`; `--dim` when filtered out)
- `__status` - live message line

## Customise
| Token | Controls |
|---|---|
| `--ik-cloth`, `--ik-ink` | backing and text |
| `--ik-thread` | sashing colour |
| `--ik-border` | outer border |
| `--ik-patch-size` | patch side (52px to 120px) |
| `--ik-gap` | sashing width |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: each patch's `href`, label, `data-ik-season` and its `--pN` background rule.

## Behaviour
Clicking a patch marks it current and announces it (the demo blocks navigation; remove the handler on a real site). Filters dim patches outside the chosen season. Below 380px wide the grid becomes three columns. Reduced motion removes the hover tilt.

## Accessibility
Native links, list semantics, `aria-pressed` filters, `role="status"` updates, 2px dashed stitch lines are decorative, dark label chips keep text readable on any patch.

## Remix ideas
- Crisp pixel-art tiles on a dark grid for a game-journal index.
- Polaroid-style squares tilted at random angles.
- Stained-glass panes with lead lines for a gothic cathedral index.
