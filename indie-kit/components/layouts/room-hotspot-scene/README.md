# Room hotspot scene
A flat-colour attic room in SVG whose furniture is the navigation.

## What it is
A single drawn room with seven objects. Each is a link to a section of the site. Hovering or tabbing to one draws a marching dashed outline and writes a note into the caption bar. A plain list under the picture repeats every link for anyone who prefers text.

## Seen on
- [bridget.party](https://bridget.party/roomfall): a full-room illustration where objects link to sections and hovering reveals an animated highlight. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-room-hotspot-scene` - root frame
- `__svg` - the room drawing
- `__spot` - an `<a>` around one object; carries `data-ik-label` and `data-ik-note`
- `__halo` - the outline that appears on hover
- `__bar`, `__caption`, `__links` - caption bar and the plain list

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-floor`, `--ik-floor-line`, `--ik-beam`, `--ik-rug` | the room |
| `--ik-wood`, `--ik-book-a`, `--ik-book-b`, `--ik-radio`, `--ik-pot`, `--ik-leaf`, `--ik-sticky`, `--ik-door`, `--ik-sky`, `--ik-sun` | objects |
| `--ik-line`, `--ik-paper` | outlines and paper tone |
| `--ik-glow` | hover outline |
| `--ik-font` | caption font |

Slots: link targets, `data-ik-label` and `data-ik-note` on each spot. Add an object by drawing a new group inside an `<a class="__spot">` with its own `__halo`.

## Behaviour
The script copies each spot's label and note into the caption while it is hovered or focused, and restores the hint afterwards. The outline animation is CSS.

## Accessibility
Real links with `aria-label`, keyboard focus shows the outline, caption is a polite live region, plain list fallback. Reduced motion keeps a still outline.

## Remix ideas
- A night room with a lamp that lights the hovered object.
- A pixel-art bedroom with a CRT in place of the radio.
- A ship's cabin with a porthole and chart table.
