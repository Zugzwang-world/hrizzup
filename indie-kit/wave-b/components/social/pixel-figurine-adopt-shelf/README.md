# Pixel figurine adoption shelf
A curio cabinet of arched niches holding canvas-drawn pixel figurines; adopt one to get its copyable image code, remembered between visits.

## What it is
An adoptables page section for a pixel artist's site. Six little figures stand in arched niches on a wooden cabinet shelf; each has a name, a one-line trait and an "Adopt me" button. Adopting one turns its card gold, makes it hop, writes a ready-made `<img>` snippet with an "adopted from" line into the code box and enables a copy button. The figures are drawn at run time from tiny letter maps (a hat, a face and a body), so a builder can make new ones by changing two data attributes.

## Seen on
- [dollarchive.neocities.org](https://dollarchive.neocities.org) - the home page links an adoptions section next to its bestiary, on a site built around the owner's own pixel figures.

## Anatomy
- `.ik-pixel-figurine-adopt-shelf` - root section; `data-ik-site` and `data-ik-path` feed the snippet.
- `__head`, `__title`, `__rules` - heading and adoption rules.
- `__shelf` - the wooden cabinet (a list).
- `__card` (`data-ik-hat`, `data-ik-body`) with `__art` (canvas), `__name`, `__trait`, `__adopt`; `__card--chosen` marks the adopted one.
- `__panel` with `__chosen` (status line), `__label`, `__code` (textarea) and `__copy`.
- `--still` is added to the root when reduced motion is on.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | card paper, figure skin and button text |
| `--ik-ink` | outlines, eyes and text |
| `--ik-wine` | titles, buttons and robes |
| `--ik-gold` | frames, hair, crowns and chosen card |
| `--ik-moss` | dresses, panel rule and adopted button |
| `--ik-cloak` | pointed hats and dark cloaks |
| `--ik-niche` | arched niche behind each figure |
| `--ik-wood` | cabinet shelf colour |
| `--ik-font-head` | titles and body font |
| `--ik-font-mono` | buttons, label and code font |
| `--ik-speed` | hover and press speed |

Content slots: title and rules; each card's name, trait, canvas label, `data-ik-hat` (`mitre`, `antennae`, `pointy`, `halo`, `crown`, `buns`) and `data-ik-body` (`robe`, `wings`, `dress`, `cloak`); the site name and image folder in `data-ik-site` and `data-ik-path`.

## Behaviour
The script reads the colour tokens and paints each 10 by 12 figure onto its canvas, pixel by pixel. "Adopt me" selects one figure (choosing another swaps it), updates the button labels and `aria-pressed`, writes the snippet and enables "Copy the code", which uses the clipboard API with a select-and-copy fallback. The chosen figure is stored in `localStorage` under `ik:pixel-figurine-adopt-shelf:chosen` and restored on the next visit. Under reduced motion the hop animation and hover lift are switched off.

## Accessibility
All controls are native buttons and a labelled read-only textarea with dashed gold focus rings. Adopt buttons are toggles with `aria-pressed`, the status line is a polite live region, and every canvas has `role="img"` with a short description. Text pairs keep at least 4.5:1 contrast.

## Remix ideas
- "Make it a pet-shop window: fish bowls instead of niches, and fish drawn from the same letter maps."
- "Turn it into a winter shelf with snowy niches, scarves as a new body type and a 'claimed' rubber stamp on adopted cards."
- "Restyle it as a 1-bit Mac window: black and white figures, dithered shelf and a pixel title bar."
