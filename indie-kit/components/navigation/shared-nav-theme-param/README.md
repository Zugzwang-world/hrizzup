# Shared nav with theme parameter
One navigation bar defined once and mounted into many sites, restyled by a theme name passed like a URL parameter.

## What it is
Webring-style communities often keep one nav in one place and let every member site embed it. This component models that: the list of links lives once in `script.js`, each host site only says which theme it wants (`data-ik-theme`, standing in for `?theme=` in an embed address) and which page is current. The demo shows three sites with the same bar in pixel, midnight and paper themes.

## Seen on
- [melonland.net](https://melonland.net/): the site-wide navigation is loaded as an embed from a nav address, with a selectable basic theme named in the URL. Ours is an original rebuild of the idea, with our own code and art; it makes no network request, so the "embed" is a script that builds the bar.

## Anatomy
- `.ik-shared-nav-theme-param` - the host site root; `data-ik-theme`, `data-ik-current`, `data-ik-site`
- `__chrome`, `__dots`, `__addr`, `__pick`, `__select` - the faux browser bar showing the embed address and a theme picker (demo furniture, removable)
- `__mount` - where the script drops the nav
- `__nav`, `__brand`, `__link` - the generated bar
- `__page` - the host page content

## Customise
| Token | Controls |
|---|---|
| `--ik-bar-bg`, `--ik-bar-text` | bar and link colours |
| `--ik-bar-hover` | hover background |
| `--ik-bar-current`, `--ik-bar-current-text` | current link |
| `--ik-bar-border` | borders |
| `--ik-page-bg`, `--ik-page-text`, `--ik-font` | host page |

Slots: edit the `LINKS` array once and every site follows. Add a theme by adding its name to `THEMES` and a `[data-ik-theme="name"]` token block.

## Behaviour
On load each host builds the nav from `LINKS` and marks `data-ik-current`. Clicking a link just changes the current marker in the demo. The theme select changes `data-ik-theme` and the shown address, and is remembered per site in `localStorage` (`ik:shared-nav-theme-param:<n>`); a `?theme=` on the page's own address sets the first site's theme.

## Accessibility
A labelled `nav` landmark with a list of links; `aria-current="page"` on the current link; focus returns to it after a click. Contrast is above 4.5:1 in all four themes.

## Remix ideas
- A webring bar with previous and next arrows from the ring members.
- A seasonal theme that switches itself by date.
- Server-side version: replace the script with a tiny include that prints the same markup.
