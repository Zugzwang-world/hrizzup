# NEW / HOT / UPDATED badges
Starburst stickers shouting NEW, HOT, UPDATED, COOL and FREE that wobble beside links and vanish once visited.

## What it is
Five attention stickers built from nested `clip-path` shapes: a 12-point burst, a 16-point flame burst, a notched ribbon, a dotted round sticker and an 8-point burst. The shape is a token, so you can swap in any polygon. In a link list a sticker disappears when its link is visited.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cinni.net](https://cinni.net/toybox/) - New and work-in-progress tags placed beside category labels.
- [foggybear42.site](https://foggybear42.site/home) - Small NEW GIF flags updated content.
- [gify.pet](https://gify.pet/) - NEW gif badges beside list items.

## Anatomy
- `.ik-badge-new-hot` - root, one per sticker; variants `--new`, `--hot`, `--updated`, `--cool`, `--free`; size modifier `--sm`
- `__face` - the coloured inner shape (the root is the outline)
- `__text` - the word
- `.is-seen` - added by the script when the link next to it is used
- `__reset` - brings stickers back

## Customise
| Token | Controls |
|---|---|
| `--ik-shape` | the polygon or `circle()` outline |
| `--ik-face`, `--ik-rim`, `--ik-ink` | colours |
| `--ik-size`, `--ik-tilt`, `--ik-speed` | size, resting angle, wobble |
| `--ik-font` | lettering |

Slots: the word and the variant. For your own word, change the text; keep it short (4 to 7 letters).

## Behaviour
Clicking the link in the same `li` marks that sticker `is-seen` (shrinks away) and stores the list in `localStorage` under `ik:badge-new-hot`. Reduced motion stops the wobble, pulse and shine.

## Accessibility
Words are real text next to real links. Text contrast is above 4.5:1 on every face. Nothing flashes; the pulse is a slow scale.

## Remix ideas
- Pastel heart-shaped stickers reading "NEW!" for a kawaii shop page.
- Grungy torn-paper tags in black and white for a zine.
- Pixel-art 8-bit badges with a hard stepped outline.
