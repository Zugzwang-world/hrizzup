# Sun arc lighting picker
A sun-icon button row (Now, Sunrise, Daytime, Sunset, Night) that forces a whole page's sky, hills and card palette to that hour.

## What it is
A small control for sites that change mood with the hour. The sun (or moon) glides along an arc to its place in the sky, the gradient and hills re-colour, windows light up at dusk, and the text panels switch to colours that stay readable. "Now" follows your own clock.

## Seen on
Inspired by [localghost.dev](https://localghost.dev/), where a sun icon with a few time words forces the site's lighting. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-sun-arc-lighting-picker` - root; `data-ik-time` holds the resolved lighting
- `__sky` - decorative layer: `__stars`, `__orbit-x` / `__orbit-y` (sun and moon path), `__cloud`, `__land`
- `__bar` - site name plus `__picker`, the sun `__icon` and five `__btn` buttons
- `__card` - the content panel, with `__title`, `__text` and `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-top`, `--ik-sky-bottom` | the sky gradient (range: any two colours) |
| `--ik-hill-far`, `--ik-hill-near` | the landscape |
| `--ik-card`, `--ik-ink` | panel background and text; keep contrast above 4.5:1 |
| `--ik-accent`, `--ik-accent-ink` | the pressed button |
| `--ik-sun`, `--ik-window` | sun glow and lit windows |
| `--ik-fade` | transition time, 0.2s to 3s |

Each time of day is a block of the same tokens under `[data-ik-time="..."]`. Slots: site name, card text, and `data-ik-default` (`now`, `sunrise`, `day`, `sunset` or `night`).

## Behaviour
Clicking a button sets `data-ik-time` on the root; CSS does the rest. "Now" maps the clock to sunrise (5 to 8), day (8 to 17), sunset (17 to 20) or night, and rechecks once a minute. The choice is remembered in `localStorage` under `ik:sun-arc-lighting-picker`. With reduced motion everything changes instantly and the clouds and rays stay still.

## Accessibility
Buttons are real `<button>`s with `aria-pressed`. The resulting lighting is spoken through a polite live region. Every palette keeps text above 4.5:1 on its panel.

## Remix ideas
- Move the `data-ik-time` attribute to `<body>` so the whole site re-lights, not just one scene.
- A pixel-art version with stepped sky bands and a chunky 8-bit sun.
- Add a "Storm" and a "Dawn fog" option with their own token blocks.
