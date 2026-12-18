# Old-web rooms index
A chunky, colourful fan-hobby home page with named rooms, an updates log and a wall of stamps.

## What it is
A starter home page for a dense hobby site about an invented cartoon: a music button, ticker, a dated updates log, rows of animated decorations, a poll, a hotlink warning with a tooltip button, fourteen icon-labelled "rooms", an RSS invitation, a webring "leaving?" box, a stamp wall and a footer. All names are invented.

## Seen on
[kopawz.neocities.org](https://kopawz.neocities.org) - borrows the layout and mood: the dated update log, the room-named navigation list, the hotlink warning with a tooltip, the hidden gif that leads to a 404, monthly polls, RSS and stamp pages. Original rebuild; no text, names or art from the site.

## Anatomy
1. `__head` - music button, logo, tagline, ticker
2. `__updates` - reverse-chronological log (`changelog-update-log`)
3. `__gifs` - animated decoration rows, plus the hidden ghost link (`hidden-secret-link`)
4. `__poll` - poll of the month with archive link (`poll-vote-widget`)
5. `__nav` - 14 named rooms (`link-directory-categorized`)
6. `__warn` - hotlink warning and site button with tooltip (`tooltip-balloon`)
7. `__rss` - feed button (`follow-feed-buttons`)
8. `__ring` - leaving message with arrows (`webring-nav-bar`)
9. `__stamps` - 99x56 stamps (`stamps-99x56-set`)
10. `__foot` - credits, guestbook link (`guestbook-classic`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-2` | pink and yellow accents |
| `--ik-border` | heavy outlines and shadows |
| `--ik-head-bg` | heading bars and logo block |
| `--ik-link` | link colour |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: logo text, updates, room names and icons, poll options, ring names (`ring` array).

## Behaviour
The script counts visits and keeps poll totals in `localStorage` (`ik:old-web-rooms-index`), toggles the 404 note from the ghost, shows the tooltip on tap too, announces webring hops, and plays a synthesised 8-bit theme only after the music button is clicked (it stops when the tab is hidden). Reduced motion freezes the decorations and the ticker.

## Accessibility
Real buttons and labelled form controls, visible dashed focus rings, tooltip linked with `aria-describedby`, decorative animations hidden from assistive tech.

## Remix ideas
- A pastel "tea party" fan site: new tokens, rounded stamps.
- A monochrome zine version with black borders and one spot colour.
- Swap the cartoon for a band, a board game or a local bus route.
