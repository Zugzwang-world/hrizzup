# Four pillars star cards
Four feature cards that explain a site's selling points, each with a clickable five-star rating.

## What it is
A glossy mid-2000s "why us" section: a gel header bar with a starburst sticker, then four cards (free forever, practice volume, pattern decks, community), each with its own colour strip, a shiny orb icon, a short pitch and stars the visitor can click to give their own rating.

## Seen on
Observed on [tatsumoto.neocities.org](https://tatsumoto.neocities.org/), which lays out feature sections such as "Free forever", "Mass immersion", "Anki decks" and "community". This component is an original rebuild of the idea, on an invented juggling club, with star ratings added.

## Anatomy
- `.ik-four-pillars-star-cards` - root
- `__head`, `__title`, `__sub` - gel header bar and headline
- `__sticker` - the rotated starburst promise (decorative)
- `__grid` and `__card` - the four cards (`data-ik-id`, `data-ik-base` = members' starting rating)
- `__icon`, `__name`, `__text` - card content
- `__stars` and `__star` - the rating radio group, built by the script
- `__verdict` - live text saying what was rated

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | panel and card background |
| `--ik-ink` | text colour |
| `--ik-line` | borders and the card's hard drop shadow |
| `--ik-accent`, `--ik-accent-deep` | header bar, first card, focus ring |
| `--ik-hue-2`, `--ik-hue-3`, `--ik-hue-4` | colours of cards two to four (strip, orb, name) |
| `--ik-sticker` | starburst sticker fill |
| `--ik-star`, `--ik-star-off` | lit and unlit stars |
| `--ik-card-tint` | striped grid backing and star tray |
| `--ik-font` | font |

Slots: headline, subline, sticker text, and each card's icon, name, text and base rating.

## Behaviour
Clicking a star sets your rating for that card, remembered in `localStorage` under `ik:four-pillars-star-cards`. Arrow keys move between stars. Stars grow slightly on hover; with reduced motion they do not.

## Accessibility
Each rating is a `radiogroup` of labelled radio buttons with arrow-key support and roving tab stop; the verdict is a polite live region. Stars also have a text label so colour is not the only signal.

## Remix ideas
- A pixel-art RPG "perks" screen with heart containers instead of stars.
- A hand-stitched felt look with embroidered stars.
- A dark neon dashboard with four glowing meters.
