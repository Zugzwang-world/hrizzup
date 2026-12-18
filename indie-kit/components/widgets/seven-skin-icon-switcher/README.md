# Seven-skin icon switcher
A "Choose a theme!" heading over seven icon buttons that reskin a whole sample homepage, from rainy lofi to 1999 grey.

## What it is
A row of picture buttons, each a tiny emblem in its own theme's colours. Press one and the entire page changes: background, boxes, fonts, borders and a few signature touches. The themes are rainy lofi city, greenhouse, plain paper, 2003 glossy, sunset mall, 1999 grey and bubblegum.

## Seen on
Inspired by [localghost.dev](https://localghost.dev/), which offers a "Choose a theme" row of icon buttons that reskin the site. Ours is an original rebuild of the idea, with our own themes, icons and sample page.

## Anatomy
- `.ik-seven-skin-icon-switcher` - root; `data-ik-theme` holds the active theme
- `__chooser` - `__heading`, `__buttons` with seven `__btn` (`__btn--lofi`, `--garden`, `--paper`, `--glossy`, `--mall`, `--grey`, `--bubble`), and `__now`
- `__site` - the sample page: `__banner`, `__nav`, `__grid` with `__main` / `__side`, and `__box` panels (about, updates, status, badges, visitors), `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-art`, `--ik-bg-size` | page colour and pattern |
| `--ik-surface`, `--ik-text` | boxes and their text |
| `--ik-accent`, `--ik-border` | headings, current link, borders |
| `--ik-banner-bg`, `--ik-banner-text` | the title banner |
| `--ik-heading-font`, `--ik-body-font` | fonts (system stacks) |
| `--ik-radius`, `--ik-border-width`, `--ik-shadow` | corner and edge character |

To add a theme: copy a `[data-ik-theme="..."]` block, give it new values, and add a button with the same `data-ik-pick`.

## Behaviour
Clicking a button sets `data-ik-theme` on the root. The choice is kept in `localStorage` under `ik:seven-skin-icon-switcher`. Move the attribute to `<body>` to skin a full site.

## Accessibility
Buttons have `aria-label` and `aria-pressed`; the active theme name is announced in a polite status line. Every palette keeps text at 4.5:1 or more. The hover lift and colour fade are switched off under reduced motion.

## Remix ideas
- Swap the seven eras for seven seasons or seven moods of one band's fan page.
- Show the icons as a vertical dock on the screen edge.
- Add a "random theme" die button that picks one for you.
