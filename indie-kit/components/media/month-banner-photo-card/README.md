# Month banner photo card
A bold "pic of the month" label over a full-width photo, with a captioned thumbnail card that links on to the photo album.

## What it is
A home-page feature: one wide photograph for the month under a shouting label, then a small card with a thumbnail and caption that leads to the whole album. Month tabs let visitors peek at earlier picks.

## Seen on
- [caramelfevers.neocities.org](https://caramelfevers.neocities.org/home): a bold label above a full-width monthly photo, with a captioned thumbnail card linking to the photo album.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-month-banner-photo-card` - root
- `__label` with the highlighted words and `__month`
- `__tabs` / `__tab` - month toggles
- `__photo` - the wide frame holding one `__scene` per month (inline SVG; `data-ik-name`, `data-ik-cap`, `data-ik-count`)
- `__card` - album link with `__thumb`, `__cap`, `__sub`, `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display`, `--ik-hand` | body, label and caption fonts |
| `--ik-ink`, `--ik-paper` | text and card colours |
| `--ik-hi` | highlighter stripe |
| `--ik-pink` | month name and focus ring |
| `--ik-sage` | tabs and album card |
| `--ik-tape` | tape on the photo |
| `--ik-fade-time` | fade length |

Slots: label words, months, photos (swap an SVG for an `img`), caption, album link.

## Behaviour
Clicking a month tab shows its scene and updates the month name, caption, count and thumbnail colours. Nothing is stored. The card link goes to `#` in the demo. Reduced motion removes the fade and tilt.

## Accessibility
Toggle buttons with `aria-pressed`, scenes with text descriptions, one clear link, visible focus.

## Remix ideas
- A black-and-white film-contact-sheet version with sprocket borders.
- A newspaper front-page photo box with a headline caption.
- A Polaroid pinned to a corkboard with the album link on the back.
