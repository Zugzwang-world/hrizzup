# Emoji nav wyrm burrow (lost & found column)
A single-column personal home page with an emoji nav row, a dragon banner, a guestbook scrap and a lost-and-found grid.

## What it is
A starter home page for a small, playful personal site: everything stacks in one warm column. The invented owner is a pocket-sized wyrm; replace the copy with your own.

## Seen on
[angelogistics.neocities.org](https://angelogistics.neocities.org): borrows the stacked order and the playful persona mood. Everything here (name, text, art) is original.

## Anatomy
- `__nav` - emoji-prefixed link row (`navbar-button-row`)
- `__banner` - title art and tagline
- `__intro` - welcome text
- `__likes` - sparkle-bulleted self description (`likes-dislikes-columns`)
- `__art` - art links
- `__guestbook` - heading link plus a local-only scrap form (`guestbook-classic`)
- `__lostfound` - two rows of five claimable items (`lost-and-found-grid`)
- `__updates` - dated list, newest first (`changelog-update-log`)
- `__footer` - the boiler-room sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-border` | text, links, outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-glow` | banner title and button colour |

Slots: every section's text and the ten lost-and-found emoji.

## Behaviour
The guestbook scrap and claimed items are remembered in `localStorage` (keys start `ik:emoji-nav-wyrm-lost-and-found-column`). Swap the guestbook for your embed service's link. Reduced motion stops the banner bob and hover tilt.

## Accessibility
Landmark nav and footer, labelled input, `aria-pressed` buttons, live regions for counts. Colours keep 4.5:1 contrast.

## Remix ideas
- A moth or bat persona with night-blue colours and star emoji.
- Swap the lost-and-found box for a "pantry shelf" or "pocket of charms".
- Make it a two-column layout with the nav as a left sidebar.
