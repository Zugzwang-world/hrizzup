# Soft pink card stack
A cosy, accessible single-column home page of stacked rounded cards, with light and dark themes.

## What it is
A starter personal site in a gentle pink cottage style: skip link, emoji navigation, a bio card with details and a "Refresh avatar" button, a pet gallery, intro, shrines, a status note, last played, currently reading, latest posts, feed links, badges and a webring list. Everything is invented.

## Seen on
[frills.dev](https://frills.dev) - borrows the stacked-cards order, the details-with-icons bio, the swappable avatar, the feed and badge sections and the many-webring block, plus the light and dark switch. Original rebuild.

## Anatomy
1. `__skip`, `__header` - skip link, brand, theme toggle (`theme-switcher`)
2. `__nav` - emoji link row (`navbar-button-row`)
3. `__bio` - avatar, refresh button, details (`profile-card-oldsocial`, `new:refresh-avatar-button`, `my-local-time`)
4. `__gallery` - three pet pictures (`shrines-grid-photo`)
5. `__intro` - welcome text
6. `__shrines` - shrine links
7. `__status` - latest note (`now-page-block`)
8. `__played`, `__reading` - last played and book (`currently-widget`)
9. `__posts` - latest posts
10. `__feeds` - feed buttons (`follow-feed-buttons`)
11. `__badges` - 88x31 style badges (`site-badges-made-with`)
12. `__rings` - eight webrings (`webring-nav-bar`)
13. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | pink and sage accents |
| `--ik-border` | outlines and dotted lines |
| `--ik-link` | links and headings (kept dark enough to read) |
| `--ik-font-head`, `--ik-font-body` | fonts |

The dark theme is one `.ik-soft-pink-card-stack[data-theme="dark"]` rule that only changes tokens.

## Behaviour
The script follows the system light/dark preference until you choose, remembers the choice, the avatar and nothing else in `localStorage` (`ik:soft-pink-card-stack`), swaps avatars at random, shows the owner's local time in Lisbon and announces random webring hops in a status line. Reduced motion removes the avatar pop and the photo hover tilt.

## Accessibility
Skip link, real buttons with `aria-pressed`, descriptive labels on every picture, a visible focus ring, and text colours checked against both themes.

## Remix ideas
- A butter-yellow kitchen theme: new tokens, same stack.
- A dark-only "moth cottage" with lantern badges.
- Swap the pet gallery for a plant-and-window shelf.
