# Mirrored header and footer links
The same seven links in a chunky pill row in the header and as plain text in the footer, sharing one current-page state.

## What it is
A long page's menu repeated at both ends: bold comic pills up top, quiet underlined words at the bottom, so nobody scrolls back to leave. Click a link in either place and both rows agree on where you are.

## Seen on
- [thenitpickycat.neocities.org](https://thenitpickycat.neocities.org/): seven links to images, videos, blogs, characters, guestbook and other pages, repeated in the header and the footer.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-mirrored-header-footer-links` - root
- `__head`, `__logo` - header band
- `__row` - a list (`--top`, `--bottom`); `__link` - a link (`--top` pill, `--bottom` text); `data-page` names its target
- `__body`, `__h`, `__p`, `__sign` - content panel
- `__foot`, `__small` - footer

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and logo fonts |
| `--ik-paper`, `--ik-ink` | page and outline colours |
| `--ik-pill`, `--ik-pill-ink` | header pills |
| `--ik-pill-hot`, `--ik-pill-hot-ink` | current page |
| `--ik-band` | header band |
| `--ik-speed` | hover time |

Slots: logo, the seven names (identical `data-page` in both rows), copy in `TEXT`.

## Behaviour
Every link carries `data-page`. Clicking any one (demo only) sets `aria-current` on every link with the same name, in both rows, and swaps the panel text. Nothing is stored. Reduced motion removes the hover tilt.

## Accessibility
Two navs with distinct labels so screen readers can tell them apart; real links; `aria-current` in both; the panel announces politely. Pills keep a thick outline in addition to colour for the current state.

## Remix ideas
- Pastel pills on top, tiny pipe-separated links below, for a kawaii shrine.
- Terminal tabs on top and a plain `man`-page footer.
- Retro window buttons on top and a status-bar footer mirroring them.
