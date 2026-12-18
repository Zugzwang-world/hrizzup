# Seasonal event buttons
Four chunky coloured buttons for seasonal event pages, with a blurb that shows which festival is selected.
## What it is
A festival menu: one bevelled button per holiday event, each in its own colour.
## Seen on
[wygolvillage.neocities.org](https://wygolvillage.neocities.org/): buttons for holiday event pages. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-seasonal-event-buttons` the panel
- `__title`, `__list`
- `__btn` with `--heart`, `--egg`, `--bat`, `--star`
- `__blurb` the description line
## Customise
| Token | Meaning |
|---|---|
| `--ik-font` | font |
| `--ik-bg` | panel background |
| `--ik-text` | text colour |
| `--ik-heart`, `--ik-egg`, `--ik-bat`, `--ik-star` | button colours |
| `--ik-line` | border and shadow |

Slots: title, button labels, `data-ik-blurb` texts, links. `data-ik-default` picks the starting button.
## Behaviour
Clicking a button (demo only) marks it current and shows its blurb; in a real site drop `preventDefault` and let the link go. Nothing stored, no animation.
## Accessibility
Real links, `aria-current`, polite live region, visible focus.
## Remix ideas
- Pixel icons per season, with snow or petals.
- Hide buttons outside their dates, showing only the current festival.
- A wooden village signpost version.
