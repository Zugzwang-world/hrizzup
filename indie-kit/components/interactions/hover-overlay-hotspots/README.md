# Hover overlay hotspots
A picture with hidden overlay layers that swap in over it when you point at hotspots, with a blocker layer that keeps stray pointers out.

## What it is
A little night-time desk scene drawn in SVG. Hover the window, lamp, cat or plant and a matching overlay layer fades in on top of the base picture: morning, a lit lamp, an awake cat, a flower. Overlays can never steal the pointer, because a transparent blocker covers them and only the hotspot buttons reach through.

## Seen on
[bridget.party](https://bridget.party/roomfall): hover animations were laid over a base picture, with a blocker layer to stop stray pointer events. Ours is an original rebuild of the idea, with our own art.

## Anatomy
- `.ik-hover-overlay-hotspots` - root, tokens, and the live `data-ik-active` list of shown layers
- `__base` - the base picture (SVG)
- `__layers` and `__layer[data-layer]` - overlay art, one per hotspot, `pointer-events: none`
- `__blocker` - transparent layer above the overlays
- `__spot--<name>` - the hotspot buttons, positioned in percent of the scene; each wears a small twinkling star (`::after`) so a resting visitor can see where to point; it hides once pinned and holds still with reduced motion
- `__bar`, `__debug` - hint line and the show-hit-areas checkbox

## Customise
| Token | Controls |
|---|---|
| `--ik-wall`, `--ik-floor` | the room colours |
| `--ik-fade` | overlay fade time |
| `--ik-spot-outline` | hit-area outline in debug mode |
| `--ik-bar`, `--ik-bar-text` | the caption bar |
| `--ik-focus` | keyboard focus ring |
| `--ik-font` | text font |

Slots: the base art, one `<g data-layer>` per overlay, and a button with the same `data-spot` and a position class.

## Behaviour
Mouse hover and keyboard focus show a layer; click or tap pins it on, again to unpin. `data-ik-active` always lists what is visible, so CSS does all the drawing. The checkbox reveals the hit areas and the blocker. No storage. Reduced motion makes layers switch instantly.

## Accessibility
Hotspots are real buttons with labels and `aria-pressed`, so keyboard and touch users get every swap. Overlay art is `aria-hidden`; the base picture has a text description. The focus ring is high contrast.

## Remix ideas
- Swap each overlay for an animated sprite strip in a pixel-art room.
- A map of a town where hovering a building lights its windows.
- A portrait where hovering the face, hat or pet changes costume.
