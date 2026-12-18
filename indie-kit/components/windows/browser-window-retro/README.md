# Retro browser window
Old-school browser chrome with toolbar buttons, a throbber, an address bar that works, and a content slot with pages.

## What it is
A lilac, bevelled browser frame holding a tiny three-page site. Links, typed addresses, Back, Forward, Reload, Stop and Home all work, with a fake load: the throbber spins, the progress bar fills and the page dims until it "arrives". Unknown addresses land on a friendly 404.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [divergentrays.com](https://divergentrays.com/) - Archived 1990s screenshot of the old site shown as a retrospective.
- [ichomancer.com](https://ichomancer.com/) - Browser-style toolbar mock: back, forward, open in tab, copy, search, download image.

## Anatomy
- `.ik-browser-window-retro` - root and tokens
- `__titlebar`, `__menu` - title and decorative menu row
- `__tools` with `__tool`, `__glyph`, `__throbber`, `__orb` - toolbar
- `__location`, `__url`, `__go` - the address bar
- `__view` - the content slot holding one `__page` article per page
- `__status`, `__msg`, `__bar`, `__fill` - status line and progress

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-page-font` | chrome and page fonts |
| `--ik-face`, `--ik-light`, `--ik-dark` | chrome and bevels |
| `--ik-title-a`, `--ik-title-b` | title bar |
| `--ik-page-bg`, `--ik-page-text`, `--ik-link` | page colours |
| `--ik-orb` | throbber colour |
| `--ik-load-time` | fake load duration (also `data-ik-load` in ms) |

Slots: add `<article class="ik-browser-window-retro__page" data-ik-url="..." data-ik-title="..." hidden>` per page; the first is home. Links inside use `data-ik-go="<url>"` with `href="#"`.

## Behaviour
The script keeps a history stack, shows the chosen page after the fake load, and updates the address bar, Back/Forward state and status line. Nothing is stored and nothing is fetched. With reduced motion the load is almost instant and the throbber, marquee and sweep stay still.

## Accessibility
Real buttons, a labelled address field, a polite live region for the page, visible focus rings, and no motion under `prefers-reduced-motion`.

## Remix ideas
- A pixel-art handheld browser with chunky square buttons and a green screen.
- A glossy 2000s tabbed browser whose tabs are your site sections.
- A text-mode browser frame with only a status line and a link list.
