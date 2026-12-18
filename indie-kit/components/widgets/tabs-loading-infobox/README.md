# Tabbed info box with loading placeholder
A four-tab info box (news, videos, profile, contact) that shows a chunky loading bar before each panel appears.

## What it is
A sidebar-style info box in the shape of a paper card with folder tabs. Clicking a tab swaps in a short "fetching the good stuff" placeholder with a stepped progress bar, then reveals the panel, like a page that used to fetch each pane from a slow server.

## Seen on
- [frammyjammy.com](https://frammyjammy.com/) - an info box with four tabs and a loading placeholder before the content. Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-tabs-loading-infobox` - root and tokens
- `__head`, `__title`, `__star` - the heading row
- `__tabs`, `__tab` - the tab buttons
- `__body` - holds the loader and the panels
- `__loader`, `__loadtext`, `__bar`, `__fill`, `__hint` - the placeholder
- `__panel` - one panel per tab; the Videos panel uses drawn CSS thumbnails (`__thumb`, `__thumb--cat`, `--zine`, `--rain`)
- `__jar`, `__lid`, `__glass`, `__label`, `__flavour`, `__small`, `__note` - a drawn jam jar beside the panels with today's flavour (drops below them under 600px)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | box background and text |
| `--ik-accent` | headings, bar and drop shadow |
| `--ik-tab-bg`, `--ik-border`, `--ik-bar-bg` | tabs, frame and bar trough |
| `--ik-load-time` | placeholder duration |

Slots: the tab names, panel content, loading messages and `data-ik-delay` in milliseconds.

## Behaviour
The script switches the selected tab, shows the loader for the delay, then reveals the panel. Fast clicking cancels the pending reveal. Nothing is stored. With reduced motion the bar stops moving and the wait shrinks to a quarter second.

## Accessibility
A real tablist: arrow keys, Home and End move between tabs, panels are labelled by their tabs and the loader is announced politely. No flashing.

## Remix ideas
- A green-screen terminal skin whose loader prints dots like a modem.
- A kawaii version with a heart bar and sticker tabs.
- Swap the delay for a real fetch of each panel's HTML.
