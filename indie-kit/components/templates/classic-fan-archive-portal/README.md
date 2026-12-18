# Classic fan-archive portal
A two-column fandom hub in navy and gold with a real guestbook.

## What it is
The home page of a fan archive that has been around for decades: masthead with a visitor count, a categorised menu down the left, a welcome, a scrolling site-updates box, sister sites, a blog teaser and a guestbook you can actually sign. The footer admits how old the layout is.

## Seen on
[sygnus.org](https://sygnus.org) - borrows its structure and mood (welcome, categorised link list, sister sites, personal blog, updates, guestbook link, history footer). An original rebuild with invented names and words.

## Anatomy
- `__masthead` - crest, title, subtitle, visitor count
- `__directory` - grouped menu (`__group`); `link-directory-categorized`
- `__welcome` - greeting paragraph
- `__updates` - `__scroll` region of dated entries; `updates-scroll-box`
- `__sisters` - `__sisterlist` of related sites; `neighbours-affiliates-list`
- `__blog` - personal blog teaser
- `__guestbook` - form and entries; `guestbook-classic` (the menu's `__guestbook-jump` link goes to it)
- `__history` - layout-history footnote; `site-history-footnote`

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | frame and masthead |
| `--ik-surface` | panel backgrounds |
| `--ik-ink`, `--ik-muted` | text |
| `--ik-accent`, `--ik-accent-2` | gold and wine red |
| `--ik-border` | outlines and heading bars |
| `--ik-heading-font`, `--ik-font` | fonts |

Slots: site name and tagline, menu groups, update entries, sister sites, the history paragraph.

## Behaviour
Signing the guestbook adds an entry at the top and keeps the last twenty in `localStorage` (`ik:classic-fan-archive-portal`). A real site would post to a server. The menu link jumps to the form and focuses it. No animation.

## Accessibility
Labelled navigation, native form controls, a keyboard-focusable scroll box and a live region for new entries. Dark text on parchment, light text on navy.

## Remix ideas
- Pastel-gel 2004 look with rounded tabs for the menu groups.
- Sci-fi terminal archive in amber on black.
- Mossy forest fan hub with leaf bullets and a wooden header.
