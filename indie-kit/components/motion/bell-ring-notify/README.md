# Bell ring with notification dot
Swings any element from its top edge like a ringing bell while a notification dot pops onto its corner.

## What it is
The "you have mail" nudge. The element pivots from its top centre with a decaying swing (22 degrees, then smaller each time), and a small round badge springs onto its top-right corner using `::after`. It ends at rest with the badge showing.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-bell-ring-notify` - put on any element (a drawn bell, a heading, a button)
- `::after` - the notification dot
- `--soft` - slower, smaller swing and a green dot
- `[data-ik-idle]` - removes the animation; add and remove it to restart (the demo does this)
- `[data-ik-loop]`, `[data-ik-paused]` - repeat forever / freeze

## Customise
| Token | Sensible range | Controls |
|---|---|---|
| `--ik-duration` | 0.8s to 3s | one ring plus its rest |
| `--ik-delay` | 0s to 2s | wait before ringing |
| `--ik-ease` | any easing | swing easing |
| `--ik-angle` | 6deg to 30deg | first swing |
| `--ik-scale` | 1.1 to 1.6 | dot pop overshoot |
| `--ik-iterations` | `1`, `3`, `infinite` | how many rings |
| `--ik-dot` | any colour | dot colour |
| `--ik-dot-size` | 8px to 22px | dot size |

Slots: the content of the element.

## Behaviour
Keyframes on `transform` for the swing and the dot's pop. The swing finishes at 70% of the duration, so a looping bell rests between rings. The demo script only restarts (by toggling `data-ik-idle`) and switches looping on and off. Reduced motion: no swing; the dot fades in.

## Accessibility
The dot is purely decorative. Put the real count in text (for example "Letters, 3 new") or visually hidden text. Looping is opt-in and nothing flashes.

## Remix ideas
- A haunted-mansion doorbell with a grey ghost-white dot and a slow wide swing.
- A pixel-art alarm clock icon that shakes with a blinking-free square badge.
- A shop sign that swings in the wind on page load and settles.
