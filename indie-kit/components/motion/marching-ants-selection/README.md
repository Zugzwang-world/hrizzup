# Marching ants selection
A black-and-white dashed selection outline that marches around any picture, heading or button, with optional resize handles.

## What it is
The classic paint-program "this is selected" outline. A pseudo-element draws four edges of alternating black and white dashes; a registered length, `--ik-o`, slides all four patterns in step, so the dashes appear to crawl clockwise around whatever the class sits on. Because the dashes alternate two colours, it stays visible on any background.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-marching-ants-selection` - put on any element that can hold a pseudo-element (wrap an `<img>`)
- `::after` - the four dashed edges
- `--handles` - adds eight small square resize handles using `::before`
- `--slow` - a calmer march
- `[data-ik-paused]` - freezes the ants (the demo's switch sets it)

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.4s to 3s | time for one pattern to advance |
| `--ik-delay` | 0s to 1s | wait before marching |
| `--ik-ease` | `linear` | keep it linear for steady ants |
| `--ik-dash` | 2px to 8px | dash length |
| `--ik-width` | 1px to 3px | outline thickness |
| `--ik-gap` | 0px to 10px | distance outside the element |
| `--ik-color-a`, `--ik-color-b` | any two contrasting colours | dash colours |

Slots: the selected content.

## Behaviour
`@property --ik-o` is animated from 0 to two dash lengths on an infinite linear loop; the four gradient positions are calculated from it. Needs `@property` support (all current browsers); otherwise the dashes simply stay still. The script only toggles pause. Reduced motion: the animation is removed and the dashes stay put.

## Accessibility
Purely decorative; it adds nothing to the accessibility tree. When a keyboard user focuses the element the outline gets thicker. It is a slow crawl, not a flash.

## Remix ideas
- A crawling red-and-white "caution" selection for a spooky warning label.
- Dotted pastel ants (round dashes, pink and white) around a kawaii sticker.
- Make it appear only on `:hover` for a scrapbook "pick a picture" gallery.
