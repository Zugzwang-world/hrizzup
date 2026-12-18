# Kawaii hub with link cards
A pastel web-hobbyist hub: wing banner, theme switcher with live skins, icon-bulleted site map, mood widget, card grid and toybox index.

## What it is
A big, friendly, deeply cross-linked home page for a web hobbyist: a banner flanked by little wings, a row of badges, a "change theme" link that really changes the page's colours, a long site map where every item has a pixel icon, a mood display, four animated cards and a toybox of categories. The demo is the invented Mochi Moon Hub.

## Seen on
- [cinni.net](https://cinni.net): borrows the structure and mood of a cute single-column hub with a change-theme link, an icon-bulleted nav list, a mood widget, a two-by-two card grid and a toybox index. This is an original rebuild; all names, text and art are new.

## Anatomy
Sections in page order, with the kit pattern each corresponds to:
- `.ik-kawaii-hub-cards__banner` - title between two wings
- `.ik-kawaii-hub-cards__badgerow` - 88x31 badges (`button-wall-88x31`)
- `.ik-kawaii-hub-cards__themelink` and `.ik-kawaii-hub-cards__themes` - the change-theme link and its panel of skins and link cards (`theme-switcher`)
- `.ik-kawaii-hub-cards__navblock` - the 29-item site map with `__tag` markers (`icon-button-nav`, `badge-new-hot`)
- `.ik-kawaii-hub-cards__mood` - mood chips and online status (`status-mood-widget`)
- `.ik-kawaii-hub-cards__cards` - two-by-two animated cards (`index-card-grid`)
- `.ik-kawaii-hub-cards__toybox` - two-column rows of animated drawn icons (pet, dress, crystal ball, maze, game pad, crayon), each with a short `__toynote`, plus an updated note (`toybox-category-index`)
- `.ik-kawaii-hub-cards__guest` - guestbook link (`guestbook-classic`)
- `.ik-kawaii-hub-cards__wall` - closing badge row (`button-wall-88x31`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-card` | page and card surfaces |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2`, `--ik-pink` | the three pastel accents |
| `--ik-border` | outlines |
| `--ik-banner` | banner colour |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-bounce` | icon bob time (1.5s to 4s) |

Slots: `data-ik-theme` on the root picks the starting skin. Skins are `[data-ik-theme="..."]` rules that only change tokens; add one by copying a rule and a swatch button.

## Behaviour
The script opens and closes the theme panel, applies the chosen skin and remembers it (`localStorage` key `ik:kawaii-hub-cards:theme`), and sets and remembers the mood (`ik:kawaii-hub-cards:mood`). Everything else is CSS. Reduced motion stops all bobbing, flapping and pulsing.

## Accessibility
Skins and moods are toggle buttons with `aria-pressed`; the theme link has `aria-expanded`; decorative icons are `aria-hidden`; the dark skin keeps text above 4.5:1. Focus rings are dashed and thick.

## Remix ideas
- A cloud-bakery version: cream and strawberry, with pastry icons for the site map.
- A moonlit witch-cottage hub with candle-flame cards and a tarot toybox.
- A school-notebook hub on lined paper with washi-tape banners.
