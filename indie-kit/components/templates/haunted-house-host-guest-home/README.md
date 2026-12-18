# Haunted house host and guestbook home
A candle-lit gothic homepage where a friendly ghost host welcomes visitors and a real guestbook awaits.

## What it is
A starter template for a fan site about old books, old houses or moody games. A crooked house with glowing windows heads the page, the keeper greets guests, a notice lists the house rules, a novel passage is quoted, and the guestbook accepts signatures. Currently and last-played lines and a list of rooms still being built finish the page.

## Seen on
[hillhouse.neocities.org](https://hillhouse.neocities.org) - borrows the idea of a haunted-house welcome, an arrow-bulleted notice, a quoted passage, a guestbook prompt, a currently block and a list of pages in progress. This is an original rebuild; all names, text, quote and art are invented.

## Anatomy
Sections in order, with the kit pattern each corresponds to:
- `__heading` (house, title) - the house-banner header
- `__host` - `haunted-host-welcome`
- `__notice` - `notice-warning-boxes`
- `__passage` - `poem-lyrics-block`
- `__guestbook` - `guestbook-classic`
- `__currently` - `currently-widget`
- `__pages` - `sitemap-page`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour |
| `--ik-surface` | panel colour |
| `--ik-text` | body text |
| `--ik-accent` | gold headings and links |
| `--ik-border` | frames and rules |
| `--ik-blood` | notice and bullets |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the house SVG, the host's words, notice items, the quoted passage, the starting guestbook entries, currently lines and the room list.

## Behaviour
Signing the guestbook adds the entry at the top and keeps up to 20 in `localStorage` under `ik:haunted-house-host-guest-home`; a real site would send them to a server. Window glow and the ghost's bob are CSS; reduced motion turns both off.

## Accessibility
Inputs have labels, empty entries move focus to the missing field, new entries are announced politely, and the decorative ghost is hidden from screen readers.

## Remix ideas
- A seaside hotel in fog: slate blues and brass, with a lighthouse instead of a house.
- A cosy witch-cottage version in moss green with a cat as host.
- A cold-case library: typewriter font, pinned notes and a tea-ring-stained guestbook.
