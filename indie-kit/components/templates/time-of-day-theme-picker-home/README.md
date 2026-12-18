# Time-of-day and theme picker home
A developer's friendly home page where visitors choose the site's theme and its light.

## What it is
One centred column with two pickers on top: seven complete themes (lofi city, garden, minimalist, 2003, vaporwave, 1999, terminal) and five times of day (Now, Sunrise, Daytime, Sunset, Night). A theme sets base colours and fonts; the time of day mixes warm or dark light into them with `color-mix`, and moves a sun or moon across a little sky.

## Seen on
[localghost.dev](https://localghost.dev): borrows the theme and time-of-day pickers that reskin the whole page, and the short column of nav list, recent posts, rings, badges and contact links. All text, names and art are invented.

## Anatomy
- `__header`: `__sky` (`__orb`, `__stars`, `__skyline`, `__cottage`: an inline-SVG workshop with a lit window and kettle steam that stops under reduced motion), `__title`, `__tag`
- `__themes` (theme-switcher)
- `__time` (new:time-of-day-picker)
- `__nav` (navbar-button-row)
- `__intro`
- `__posts` (blog-post-list)
- `__rings` (webring-nav-bar)
- `__badges` (site-badges-made-with)
- `__contact` (contact-links-card)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-text`, `--ik-accent`, `--ik-border` | final colours; computed from the theme's `--ik-t-*` values and the light's `--ik-lt-*` mix amounts (0% to 90%) |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-radius` | corner radius |

To add a theme, add a `[data-ik-theme="name"]` rule that sets the five `--ik-t-*` colours and fonts, plus a button with `data-ik-pick="name"` and its name in `THEMES` in script.js. To add a light, add a `[data-ik-lit]` rule.

## Behaviour
The script writes `data-ik-theme`, `data-ik-time` and the resolved `data-ik-lit` onto the root and remembers the choice in `localStorage` under `ik:time-of-day-theme-picker-home`. "Now" reads the visitor's clock (5 to 8 sunrise, 8 to 17 day, 17 to 20 sunset, otherwise night) and re-checks every minute. Reduced motion removes the colour and sun transitions.

## Accessibility
Both pickers are button groups with `aria-pressed`; a polite note says what light is active. Night mixes text toward light and surfaces toward dark so contrast holds.

## Remix ideas
- Add a "season" picker that swaps leaf, snow and blossom decorations.
- Make the sky a pixel-art city window for the lofi theme.
- Let the light follow real sunrise times for a visitor's place.
