# Follow and RSS buttons
A bold "follow along" panel: a drawn feed icon, toggle buttons for several feeds and a copyable feed address.

## What it is
How an indie site says "subscribe, but without a platform". Each feed has its own Follow toggle, and below them a read-only feed address with a Copy button for people who use a feed reader. The orange feed icon is drawn in pure CSS and its arcs pulse gently.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - Footer row of small icons for RSS, mail, Bandcamp, SoundCloud, Bluesky, YouTube and Instagram.
- [bluemoonfalls.com](https://bluemoonfalls.com/) - RSS feed link in the sidebar and mobile menu.
- [frills.dev](https://frills.dev/) - RSS feeds for all, blog, bookmarks, changelog.
- [herotrap.neocities.org](https://herotrap.neocities.org/) - RSS icon link and sprite-headed social link list.
- [kopawz.neocities.org](https://kopawz.neocities.org/) - RSS button with invitation to use a feed reader.
- [pirahxcx.neocities.org](https://pirahxcx.neocities.org/) - Atom feed button.

## Anatomy
- `.ik-follow-feed-buttons` - root with tokens
- `__top` with `__rss` (`__dot`, `__arc--1`, `__arc--2`), `__title`, `__sub`
- `__list` / `__item` - each has `__what` (name and blurb) and a `__follow` toggle with `data-id`
- `__feed` - `__label`, `__copyrow` with `__url` and `__copy`
- `__status` - polite message line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font (titles use Impact) |
| `--ik-paper`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-orange`, `--ik-orange-dark` | feed icon and button colours |
| `--ik-follow-on`, `--ik-follow-on-ink` | the followed state |
| `--ik-shadow` | the hard offset shadow |
| `--ik-wave-time` | icon pulse cycle |

Slots: feed names and blurbs, the feed address, the title and subtitle.

## Behaviour
Follow buttons toggle and remember their state in `localStorage` as `ik:follow-feed-buttons`; a real site would link to an account or a feed reader. Copy uses the clipboard when available and otherwise selects the address for manual copying. The icon arcs fade softly in a loop, which stops under reduced motion.

## Accessibility
Buttons carry `aria-pressed` and an explicit label naming their feed; the address is a labelled input; results are announced through a status region.

## Remix ideas
- A pixel-art bell and mailbox set in green phosphor.
- Gummy pastel pill buttons with a heart-shaped feed icon.
- A rubber-stamp "SUBSCRIBED" mark that thumps onto each row.
