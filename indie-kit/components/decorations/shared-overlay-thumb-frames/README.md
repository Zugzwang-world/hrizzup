# Shared overlay thumbnail frames
Twelve thumbnails dressed by three shared frame overlays (gilt, stamp, film), one per row, switchable all at once.

## What it is
One overlay is defined once and laid on top of every thumbnail that needs a frame, so the pictures can change without redrawing a border. A base frame serves most rows and two alternates dress other rows. Here the overlays are pure CSS gradients with see-through middles, so no image files are needed.

## Seen on
[incessantpain.neocities.org](https://incessantpain.neocities.org/): Thumbnails sit in frames made from one shared overlay image, with two alternate overlays used for different rows. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-shared-overlay-thumb-frames` - root, holds the three overlay values and `data-ik-style`
- `__head`, `__title`, `__opts`, `__opt` - heading and the frame-style radios
- `__grid`, `__item` (`--row1`, `--row2`, `--row3`) - rows that pick an overlay
- `__btn`, `__pic` (twelve scene variants), `__plate` - a thumbnail; the frame is its `::after`
- `__cap` - live caption

## Customise
| Token | Controls |
|---|---|
| `--ik-overlay-gilt` | the gilt frame overlay (one gradient value) |
| `--ik-overlay-stamp` | the postage-stamp frame overlay |
| `--ik-overlay-film` | the film-strip frame overlay |
| `--ik-ov-row1` | which overlay row 1 uses |
| `--ik-ov-row2` | which overlay row 2 uses |
| `--ik-ov-row3` | which overlay row 3 uses |
| `--ik-panel` | gallery background |
| `--ik-ink` | text |
| `--ik-accent` | title and outline colour |
| `--ik-focus` | focus ring |
| `--ik-font` | font |

Slots: title, picture scenes (the `__pic` variants), plate numbers and names (data-ik-name), row assignment of overlays.

## Behaviour
Each item reads its overlay from `--ik-ov`, which points at the row's overlay token. The radios set `data-ik-style` on the root so every row uses one overlay, or `rows` to return to the per-row mix. Clicking a picture selects it and writes a caption. Reduced motion removes the hover zoom.

## Accessibility
Pictures are buttons with name and plate number and `aria-pressed`, the style choice is a real radio group in a fieldset, the caption is a polite live region, and focus is a cyan ring.

## Remix ideas
- A pastel scalloped lace overlay for the base and ribbon for the alternate.
- A pixel-art frame set with chunky corners in a dark UI.
- Snapshot, slide mount and contact-sheet overlays for a photography blog.
