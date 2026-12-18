# Start menu with sitemap and system info
A START button on a taskbar that opens a panel with the site name, a close box, a sitemap list and a made-up system info block.

## What it is
A tiny fake desktop: icons, a bevelled taskbar with a clock, and a START panel that doubles as the site's navigation. The panel header carries the site name and a logo, the left column lists pages with a link to the full sitemap, and the right column is a joke "system information" card naming an invented operating system and the real host.

## Seen on
[nenrikido.neocities.org](https://nenrikido.neocities.org/): a START button and panel with a close control, icon, site name, sitemap link and system info. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-start-menu-sitemap-sysinfo` - root; `data-ik-open` is `true` or `false`
- `__desktop` - the whole scene, with `__wall` text and `__icons`
- `__panel` - the menu: `__head` (`__logo`, `__name`, `__close`), `__cols`
- `__map` - sitemap navigation, with `__sitemap` link; `__sys` - system info list
- `__bar` - taskbar: `__start`, `__task`, `__clock`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-desktop`, `--ik-desktop-dot` | desktop colour and dot pattern |
| `--ik-face`, `--ik-light`, `--ik-dark` | bevelled grey surfaces |
| `--ik-head-a`, `--ik-head-b` | panel header gradient |
| `--ik-text`, `--ik-select` | text and highlight colours |
| `--ik-bar-height` | taskbar height |

Slots: site name, sitemap links, the system info rows (`dt`/`dd` pairs), taskbar title, desktop icons. Set `data-ik-open="false"` to start closed.

## Behaviour
START toggles the panel. The close box, Escape, or a click outside shuts it. The clock shows local time and the "uptime" row counts minutes since page load. The timer pauses while the tab is hidden. Nothing is stored. Reduced motion removes the panel's rise.

## Accessibility
START has `aria-expanded` and `aria-controls`; the panel is a labelled section; the sitemap is a `nav`; the current page is marked with `aria-current`. Closing returns focus to START.

## Remix ideas
- A cosy forest-green "bark OS" with leaf bullets in place of the flag.
- A black-and-amber terminal menu with the system info as a boot report.
- A pastel candy panel whose sitemap links are little stickers.
