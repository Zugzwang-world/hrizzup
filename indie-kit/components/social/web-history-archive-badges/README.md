# Web-history archive badges
A shelf of badges for every old host a site has lived on, each opening a peek at the saved copy; filter by era.

## What it is
A museum case of the homes your website has had. Every badge is styled like the host it stands for (all invented here), and clicking one fills a little browser window with the title and a note about how the page looked then.

## Seen on
- [bmh.neocities.org](https://bmh.neocities.org/): badges linking to archived pages from older hosting services, like a web-history gallery. Ours is an original rebuild of the idea, with invented hosts and our own badge art.

## Anatomy
- `.ik-web-history-archive-badges` - root
- `__filters` / `__filter` - era toggle buttons
- `__shelf` / `__item` - the list; `__badge` with a `--host` modifier, `__name`, `__since`
- `__viewer`, `__titlebar`, `__addr`, `__page`, `__ptitle`, `__pnote`, `__pmeta`, `__open` - the saved-copy window

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-paper`, `--ik-ink` | case background and text |
| `--ik-case`, `--ik-case-dark` | wooden frame |
| `--ik-accent` | focus ring and selected badge |
| `--ik-badge-w` | badge width (height stays 64px) |

Slots: each badge link carries `data-ik-host`, `data-ik-year`, `data-ik-title`, `data-ik-note`, `data-ik-snaps`; each list item carries `data-ik-era`. Make a new badge look with a new `__badge--name` modifier.

## Behaviour
Filter buttons hide list items by era. Clicking a badge (the real link is `#` in this demo) fills the viewer and marks the badge current. Point real links at your archived copies and drop `preventDefault`. Nothing is stored.

## Accessibility
Filters use `aria-pressed`, the selected badge uses `aria-current`, and the viewer is `aria-live="polite"`. Hover lift is removed with reduced motion.

## Remix ideas
- A cassette-shelf version where each host is a tape spine.
- A dark terminal version listing hosts as `ls -l` rows with year stamps.
- Postage stamps instead of badges, with a postmark for the year.
