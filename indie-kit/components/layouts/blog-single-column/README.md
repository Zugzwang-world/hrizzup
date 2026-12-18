# Blog single column
A narrow reading column with a featured post, a dated post list that filters by topic, and a day/night toggle.

## What it is
The calm blog layout: one column about 38rem wide, centred, with generous type. A featured post opens the page, and below it an index of dates and titles. The column is already one column, so it only tightens its padding on phones (and drops the date above the title at 360px and below).

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [sadgrl.online](https://sadgrl.online/) - Home page is a single essay with heading, rose image and closing line.

## Anatomy
- `.ik-blog-single-column` - root with `data-ik-theme="day|night"` and the tokens
- `__page` - the centred column
- `__header` with `__site`, `__nav`, `__theme`
- `__main` holding `__feature` (`__date`, `__title`, `__lede`, `__more`) and the list section
- `__heading`, `__filters`, `__list` (`<li data-ik-tags>`), `__empty`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | reading and UI fonts |
| `--ik-bg`, `--ik-ink`, `--ik-muted` | page and text colours |
| `--ik-accent` | accent colour |
| `--ik-rule` | hairlines |
| `--ik-measure` | column width |

The night theme is the same tokens redefined under `[data-ik-theme="night"]`. Slots: posts, tags (`data-ik-tags="notes making"`), filter buttons, footer.

## Behaviour
Filter buttons hide list items whose tags do not match and show a friendly empty line when none do. The theme toggle switches `data-ik-theme` and remembers the choice in `localStorage` under `ik:blog-single-column`. No animation.

## Accessibility
Buttons are native and use `aria-pressed`; dates are `<time>` elements; focus outlines are thick and visible; both themes are above 4.5:1.

## Remix ideas
- Typewriter look: monospace body, ink-stamp dates, off-white recycled paper.
- Add margin notes that sit beside the column on wide screens.
- A cosy dark theme with warm lamp-light highlights and a reading-progress line.
