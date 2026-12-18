# Afterimage trail
Colour-shifted ghost copies that lag behind a moving sticker, heading or button to give it a speed trail.

## What it is
A sweep with a trail. The real item travels back and forth; a few ghost copies run the same motion a fraction of a second later, each fainter and shifted further around the colour wheel, so a streak of after-images follows it. The script makes the ghosts from the one item you write, so the markup stays simple. The demo sweeps a chrome hover craft, a heading and a button along neon lanes.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-afterimage-trail` - the root; a one-cell grid in which everything stacks; holds the tokens and `data-ik-ghosts`
- `.ik-afterimage-trail__item` - the real item (one per root)
- `.ik-afterimage-trail__ghost` - copies made by the script, behind the item, with `--ik-g` set to 1, 2, 3...
- `[data-ik-paused]` - set by the demo's switch

Without the script the item still sweeps; it just has no trail. Ghosts can also be written by hand with `--ik-g` set inline.

## Customise
| Token | Range | Controls |
|---|---|---|
| `--ik-duration` | 1s to 8s | time for one sweep |
| `--ik-delay` | 0s to 3s | extra start offset |
| `--ik-ease` | any easing | easing of the sweep (sharper easing makes longer trails at the ends) |
| `--ik-distance` | 40px to 50vw | how far it moves each way |
| `--ik-lag` | 0.04s to 0.25s | gap between a ghost and the one before it |
| `--ik-ghost-opacity` | 0.3 to 0.8 | strength of the nearest ghost |
| `--ik-ghost-hue` | 0deg to 60deg | colour shift added per ghost |

Slots: the item's content; `data-ik-ghosts` (0 to 10).

## Behaviour
Item and ghosts share one keyframe animation (`alternate`, infinite) and differ only in start delay, so the trail follows any easing for free. The script clones the item, strips ids and removes copies from the tab order. The demo script also wires the freeze switch. With reduced motion the item stays put and no ghosts are made visible.

## Accessibility
Ghosts are `aria-hidden`, `pointer-events: none` and out of the tab order, so a link or button exists once for keyboard and screen-reader users. The real item moves, which makes it harder to click: offer a freeze switch where it matters. No flashing.

## Remix ideas
- A rainbow comet trail behind a "new!" sticker on a shop page (raise `--ik-ghost-hue`).
- Soft grey ghosts behind a floating ghost character for a spooky guestbook.
- Tight, short-lag ghosts behind a pixel runner on a high-score banner.
