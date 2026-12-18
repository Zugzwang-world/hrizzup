# Plain text home with webring and themes
Deliberately plain self-deprecating home: text nav, one content block, webring bar, working theme switcher, email as a picture, badges and a view-source link.

## What it is
An almost-unstyled personal page that is proud of being plain. Wren's website has a lopsided doodle, six text links, a little about-me, three recent things, a webring bar and four colour themes. All content is invented.

## Seen on
[zumi.neocities.org](https://zumi.neocities.org) - borrows the plain single column with a text nav, a webring bar, a theme label that switches themes, an email shown as a picture, small badges and a "view source?" link. Ours is an original rebuild with invented text and art.

## Anatomy
1. `__header` - doodle, title, subtitle
2. `__nav` - six text links separated by bars (pattern `navbar-button-row`)
3. `__content` - greeting, recent list and the email picture (pattern `new:email-as-image`)
4. `__ring` - previous, ring name and site, next (pattern `webring-nav-bar`)
5. `__themes` - theme name button (pattern `theme-switcher`)
6. `__badges` - three 88x31 badges (pattern `site-badges-made-with`)
7. `__links` - feed, social, guestbook and view source (pattern `follow-feed-buttons`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and bar colours |
| `--ik-text`, `--ik-muted` | text and small print |
| `--ik-accent` | link colour |
| `--ik-border` | rules and borders |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-mono` | fonts |
| `--ik-width` | column width |

Themes are `[data-ik-theme="night"]`, `"paper"` and `"terminal"` blocks that only reset tokens. Slots: all text, the `RING` list and `EMAIL` in script.js.

## Behaviour
The theme button cycles Original, Night, Paper and Terminal and remembers the choice in `localStorage` (`ik:plain-text-theme-ring-home`). The email is painted on a canvas in the current link colour, so scrapers see no address. The ring's prev and next move through a list of invented sites. No animation.

## Accessibility
Plain links and buttons, `aria-current` on the nav, a spoken alternative for the email picture, a live region for the ring. Every theme keeps text at 4.5:1 or better.

## Remix ideas
- A recipe-notes site with a cream theme and a "view the recipe source" link.
- A tiny school-notes page for a class, themes named after subjects.
- A hacker-zine front page that stays terminal-only.
