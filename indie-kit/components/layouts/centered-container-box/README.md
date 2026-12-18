# Centered container box
A single bordered box centred on a tiled wallpaper holding header, nav, content and footer.

## What it is
The "one little box" site: the whole page is a single decorated container in the middle of a patterned background. This demo is a cream lunchbox of a page with an orange border and a sky-blue nav strip, floating on a tiled sky of chunky clouds. It already fits phones, because the box is `min(100%, width)`.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-centered-container-box` - root, centres the box and holds tokens
- `__box` - the bordered container
- `__header` with `__sparkle`, `__title`, `__tagline`
- `__nav` - square button links with a hard shadow
- `__content` with `__heading`, `__mood`, `__moods`, `__list`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-box-bg`, `--ik-ink` | box and text colours |
| `--ik-border` | border, dashed rules, pressed mood button |
| `--ik-tint` | striped header, hover and footer tint |
| `--ik-heading`, `--ik-link` | title/heading and link colours |
| `--ik-accent`, `--ik-accent-ink` | nav bar and its text |
| `--ik-sticker` | mood sticker |
| `--ik-box-width` | box maximum width |

Slots: title, nav, intro, mood buttons (`data-ik-mood`), list, footer. The wallpaper lives on the demo stage; give your page background any tile.

## Behaviour
The mood buttons change the sticker text and remember the choice in `localStorage` under `ik:centered-container-box`. No animation; reduced motion removes the static tilt and press offset.

## Accessibility
Buttons are native with `aria-pressed`; nav has `aria-current`; visible focus rings; contrast above 4.5:1.

## Remix ideas
- A black box with green terminal borders on a starfield.
- A paper note pinned to a corkboard background.
- A pink gingham kawaii box with pill buttons and heart bullets.
