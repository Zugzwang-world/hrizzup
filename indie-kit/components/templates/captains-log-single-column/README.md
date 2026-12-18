# Captain's log single-column fan site
A cosy nautical home page: one stacked parchment column, a sailing banner, three link lists and a log of updates.

## What it is
A single-column fan and personal site in the style of a ship's logbook. Nine icon links sit on top, then a drawn sea banner with a bobbing ship, three titled link boxes (personal, shrines, odds and ends), a welcome note with a barometer button and a ship's bell, the "captain's log" update feed, two link-back flags and a guestbook link.

## Seen on
[seafare.neocities.org](https://seafare.neocities.org): borrows the one-column structure and cosy mood (icon row, banner, three titled link lists, update log written as a captain's log, link-back banners with a no-hotlinking note, guestbook as a link out, sea-motif dividers). Names, text and art are invented.

## Anatomy
1. `__icons` - `navbar-button-row`
2. `__banner` - sea scene with title
3. `__navs` with three `__navbox`es - `sidebar-link-boxes` (the second one is the `shrine-page` directory)
4. `__divider` - `divider-pixel-set`
5. `__welcome` with barometer and bell
6. `__log` with `__entries` - `changelog-update-log`
7. `__divider` again
8. `__linkback` with `__flags` - `link-back-button-code`; `__guest` - `guestbook-classic`
9. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg` | sea colour around the column |
| `--ik-surface` | parchment panels |
| `--ik-text` | ink |
| `--ik-accent`, `--ik-accent-2` | teal and brick accents |
| `--ik-border`, `--ik-rope` | rope border and outline |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: site title, nav items (icons come from the `<symbol>` set), log entries, flag text. Change the banner by editing the inline SVG.

## Behaviour
The barometer picks a random forecast line (never the same twice in a row). The bell rings a number of strokes based on the hour, using WebAudio, only after the button is pressed. Nothing is stored.

## Accessibility
Icon-only links have `aria-label`s, the forecast is `aria-live="polite"`, focus outlines are clear. Waves and the ship's bobbing stop under reduced motion.

## Remix ideas
- Woodland version: moss panels, mushroom icons and a "ranger's journal" log.
- Space-station logbook: dark panels, constellation icons, "stardate" entries.
- Lighthouse keeper: add a rotating lamp and make the log a weather diary.
