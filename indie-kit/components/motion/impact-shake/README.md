# Impact shake
A short, decaying impact shake for game-like moments on any element, dormant until a visitor's own action sets data-ik-hit.

## What it is
The jolt you feel when a hit lands: one sharp displacement and tilt that decays over half a second, with a brief brightening on the first frame. It is opt-in by design: nothing shakes on load, only when something sets `data-ik-hit="shake"` on the element. The demo is a little slime arena with the slime (a real button), a "K.O.!" heading, a link and the whole screen, each shaken from its own hit button; a switch turns shaking off.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-impact-shake` - any element that may be hit (tokens live here)
- `[data-ik-hit="shake"]` - while present the shake runs once
- `[data-ik-hit="flash"]` - the gentle alternative: one brightening, no movement
- the demo script - sets the attribute on press, removes it on `animationend`, and picks `flash` when shaking is off or reduced motion is on

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 0.25s to 1s | length of one shake |
| `--ik-delay` | 0s to 0.5s | wait before it starts |
| `--ik-ease` | `linear`, `ease-out` | timing across keyframes |
| `--ik-distance` | 2px to 24px | size of the first jolt (later ones shrink) |
| `--ik-angle` | 0deg to 6deg | matching tilt |

Slots: any element; the trigger code.

## Behaviour
Plain CSS keyframes; the script restarts the animation by removing and re-adding `data-ik-hit` (with a reflow between), and clears it at `animationend` so the element returns to rest. The switch is not stored. With reduced motion every hit is the brief brightening only.

## Accessibility
Shaking only follows the visitor's own click or key press, never the page loading, and a visible switch turns it off. Reduced-motion users get no movement at all. The one brightening per hit is small and lasts a fraction of a second, with at most one per press.

## Remix ideas
- A "wrong password" box that jolts once, in red, on a spooky login page.
- A guestbook "sign" button that thumps the whole card when the entry is sent.
- Pixel-art boss with heavier `--ik-distance` and a longer `--ik-duration` for a bigger hit.
