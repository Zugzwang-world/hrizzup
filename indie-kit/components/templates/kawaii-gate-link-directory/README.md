# Kawaii gate and link directory
A two-step kawaii personal site: an entrance gate, then a long link-list home.

## What it is
The first view is an entrance: a content-note list, two ways in (a clickable CSS-drawn bear or a plain text link), a webring block, a dialog-style ring control with Previous / Random / Next, and a badge wall. Entering reveals the home page: nav with struck-through unfinished pages, a now-playing card and lowercase link lists with hover tooltips.

## Seen on
[foggybear42.site](https://foggybear42.site): borrows the entrance-then-home structure, the webring dialog idea and the plain lowercase link lists. All names, copy and art here are original.

## Anatomy
- `__gate` - entrance with `__warning` list (`splash-enter-page`) and `__bear` enter link
- `__rings` - webring arrows (`webring-nav-bar`) and `__dialog` (`new:webring-win7-dialog`)
- `__badges` - badge row (`button-wall-88x31`)
- `__home-head` - title, NEW flag (`badge-new-hot`), nav, construction note (`under-construction-banner`)
- `__player` - now-playing card (`now-playing-card`)
- `__directory` - categorized lists with tooltips (`link-directory-categorized`)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and boxes |
| `--ik-text`, `--ik-link` | text and links |
| `--ik-accent`, `--ik-accent-2` | strawberry and mint accents |
| `--ik-border` | box outlines |
| `--ik-bear` | mascot colour |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: content notes, ring names (`RINGS` in script.js), track notes (`MELODY`), link lists (`data-tip` is the tooltip).

## Behaviour
Either entrance link swaps gate for home; "back to the gate" swaps back. The ring dialog cycles a list of invented sites. The player synthesizes a short lullaby with WebAudio only after pressing play. Nothing is stored.

## Accessibility
Focus moves to the new view's title. Dialog status is polite, tooltips appear on focus as well as hover, and motion stops under reduced motion.

## Remix ideas
- Moody "night garden" version with a moth mascot and lantern badges.
- A band-fan version where the link directory lists albums and lyrics.
- Swap the dialog for a retro chat-window ring control.
