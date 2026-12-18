# Float bob
A gentle up-and-down floating loop with a slight tilt, for stickers, mascots, headings, buttons and pictures.

## What it is
A motion preset, not a widget. Put the class `ik-float-bob` on any element and it drifts up and down like a balloon, tilting a little as it goes. It uses the independent `translate` and `rotate` properties, so it never fights with a `transform` the element already has.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-float-bob` - the whole thing: add it to any element (an `svg`, an `h2`, a `button`, a `div` picture)
- `--ik-i` - optional stagger index you set on the element in the markup (`style="--ik-i:2"`)
- `[data-ik-pause]` - demo-only button wired by `script.js`

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 2s to 6s | one full bob |
| `--ik-delay` | -2s to 0s | offset per `--ik-i` step, so neighbours bob out of sync |
| `--ik-ease` | `ease-in-out`, `cubic-bezier(.45,0,.55,1)` | easing |
| `--ik-distance` | 6px to 30px | how high it rises |
| `--ik-angle` | 0deg to 6deg | tilt each side |

Content slots: whatever element carries the class.

## Behaviour
Two infinite CSS animations (rise and tilt, the tilt a bit slower so the loop never looks mechanical). Order in a group comes from `--ik-i`, not script. `script.js` is demo-only: it flips `--ik-play` to pause every loop. Under reduced motion the animation is removed and the element simply sits still.

## Accessibility
Nothing is hidden or replaced; the element keeps its role and text. Motion is slow and small, nothing flashes. `prefers-reduced-motion` turns it off. The pause switch is a real button with `aria-pressed`.

## Remix ideas
- A heavier, slower bob with a deep shadow for a hot-air-balloon mascot.
- Swap `--ik-distance` to 3px and `--ik-duration` to 1.6s for a breathing-idle sticker on a cottagecore page.
- Add a drop shadow filter that shrinks as the object rises for a hovering-spaceship feel.
