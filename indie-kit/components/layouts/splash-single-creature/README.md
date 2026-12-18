# Splash: single creature
A minimal gate: one short line, a greeting and one clickable creature as the only way in.

## What it is
Almost nothing on the page except a pink axolotl. It bobs, wags its tail and answers a click with a puff of bubbles. In the demo the link is `#`; point it at your homepage.

## Seen on
- [fish2fish.neocities.org](https://fish2fish.neocities.org/): a minimal gate with a short line, a greeting heading and one clickable fish picture. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-single-creature` - root
- `__line`, `__hello`, `__hint` - the three bits of text
- `__door` - the link wrapping the artwork; `__svg`, `__tail` - the drawing
- `__bubbles` / `__bubble` - click effect, made by the script

## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-belly`, `--ik-gill`, `--ik-ink` | creature colours |
| `--ik-text`, `--ik-bubble` | text and bubbles |
| `--ik-font` | font |
| `--ik-bob-time` | bob speed |

Slots: the words, and the SVG itself (swap in any picture; keep `__door` around it).

## Behaviour
The click handler prevents the demo link and sprays seven bubbles; remove `preventDefault` to let the link navigate. Nothing is stored. Reduced motion stops all movement and skips the bubbles.

## Accessibility
One link, labelled; focus ring; no sound; no flashing.

## Remix ideas
- A moth that flutters toward the cursor.
- A pixel cat that blinks, with a speech bubble greeting.
- Make the creature's mood depend on the time of day.
