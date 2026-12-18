# Lava lamp blobs
Soft wax blobs that rise, merge and split like a lava lamp, drawn as a low-resolution metaball field with a heat slider.

## What it is
A warm 70s background. Eight blobs wander up and down; for every cell of a small grid the script adds up how close each blob is, and where the total passes a threshold it paints wax, shading from an edge colour to a hot core. The small canvas is stretched over the page, which gives the soft, slightly blurry look for free.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-lava-lamp-blobs` - root, tokens, `data-ik-*` settings
- `__canvas` - the field (`aria-hidden`)
- `__card` - sample newsletter card (`__kicker`, `__title`, `__text`)
- `__heat`, `__range`, `__value` - the speed slider and its word

## Customise
| Token | Controls |
|---|---|
| `--ik-bg-top`, `--ik-bg-bottom` | the liquid; hex values only, the script reads them |
| `--ik-wax-edge`, `--ik-wax-core` | wax gradient; hex values only |
| `--ik-card-bg`, `--ik-card-text`, `--ik-card-edge`, `--ik-card-accent`, `--ik-font` | the card |

Slots: card text, `data-ik-blobs` (count) and `data-ik-res` (field cells across; higher is sharper and slower).

## Behaviour
The script builds a pixel grid sized to the page, recomputes it each frame, and puts it on the canvas. The slider scales time. It pauses when the tab is hidden. With reduced motion one still frame is drawn and the slider only redraws. Nothing is stored.

## Accessibility
Canvas is decorative. The slider is a native range input labelled "heat" with an `output` word. The card is dark purple on cream (over 11:1). The blobs move slowly and never flash.

## Remix ideas
- Ocean-at-night: cyan blobs on navy, with tiny rising bubbles.
- Grayscale ink-in-water for a minimalist zine.
- Candy store: lime and hot pink wax with a gloss highlight on each blob.
