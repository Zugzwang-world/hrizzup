# Before and after slider
Two drawn versions of the same scene with a draggable divider: a tatty armchair "before" and a freshly reupholstered "after".

## What it is
A comparison picture for projects, restorations and glow-ups. Drag anywhere across the picture (or use the keyboard) and the "before" version is revealed from the left while the "after" waits underneath. Masking-tape labels and a handwritten title keep it homespun.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-before-after-slider` - root (`figure`) with tokens and `data-ik-start` (starting percent)
- `__title`, `__note` - heading and caption
- `__frame` holding `__pic--after`, `__before` (clipped layer with its own `__pic`), two `__tag` labels, `__handle` with `__grip`
- `__range` - a transparent native range input covering the frame

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-line` | divider colour |
| `--ik-handle` | grip colour |
| `--ik-tape` | label tape colour |
| `--ik-ratio` | picture aspect ratio |
| `--ik-width` | maximum width |

Slots: both pictures (swap SVGs for `<img>` of the same size), the two tags, title, note, `data-ik-start`.

## Behaviour
The script copies the range value into `--ik-pos`, which CSS uses to clip the "before" layer and place the handle. It also writes a spoken value to `aria-valuetext`. Nothing is stored and nothing animates.

## Accessibility
A real range input gives mouse, touch, and keyboard (arrows, Home, End, Page keys) for free, labelled and with a spoken value. The handle shows a clear focus ring. The pictures have text descriptions.

## Remix ideas
- A vertical split for tall subjects such as a before-and-after garden.
- A scanned-newspaper "then and now" with the then half in halftone.
- A day-and-night version of the same street with a moon and sun grip.
