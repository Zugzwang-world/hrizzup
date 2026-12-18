# Theme: starry space
Deep-space skin with layered stars that twinkle slowly, a ringed planet in the banner, orbit-pill navigation and glowing panels.

## What it is
A complete skin for the shared sample homepage: site-title banner, five-link navigation, an about-me box, three dated updates, a widgets column (status line, four badge buttons, visitor counter) and a footer. Every theme in this set uses the same skeleton, so the skins can be compared side by side; this one is the "a small homepage drifting between large things" look.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-starry-space` - root, holds all tokens and the page background
- `__banner`, `__title`, `__tag` - site title banner
- `__nav` - five links; the current page has `aria-current="page"`
- `__body`, `__main`, `__widgets` - two-column layout that stacks below 560px
- `__box` - shared panel class, with `__about`, `__updates`, `__status`, `__counter`
- `__list`, `__date` - the dated updates
- `__badges`, `__badge` - four small badge buttons
- `__digits`, `__digit` - visitor counter (the number is also given once as plain text in `__sr`)
- `__footer` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | panel and banner surface |
| `--ik-text` | body text colour |
| `--ik-accent` | headings and highlights |
| `--ik-accent-text` | text on accent-coloured controls |
| `--ik-border` | borders and rules |
| `--ik-font-head` | heading font |
| `--ik-font-body` | body font |
| `--ik-badge-bg` | badge button background |
| `--ik-badge-text` | badge button text |
| `--ik-digit-bg` | visitor counter digit background |
| `--ik-digit-color` | visitor counter digit colour |
| `--ik-bw` | border thickness |
| `--ik-radius` | corner rounding |

Slots: title and tagline, the five nav labels, the about text, three updates, the status line, four badges, the counter digits and the footer. Signature decorations (pseudo-elements and extra rules at the end of style.css) can be deleted for a plainer version of the same skin.

## Behaviour
Pure HTML and CSS, no script. A slow decorative animation runs in the background; with reduced motion it stops. The layout is one column at 320px and two columns above 560px.

## Accessibility
Landmarks (header, nav, aside, footer), one h1, h2 headings per box, visible focus outlines, current page marked with `aria-current`. Text colours keep at least 4.5:1 contrast on their backgrounds. Animation is decorative, slow, and disabled under prefers-reduced-motion.

## Remix ideas
- A bright daytime sky version: pale blue, drifting clouds and a sun in the banner.
- Retro-future cockpit: amber text, scanlines and square panels.
- Add a shooting star that crosses the banner every half minute.
