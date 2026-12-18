# Pixel zoom notice
An updates notice box with a pixel warning icon that live-checks browser zoom so pixel art stays crisp, plus a phone-layout feedback poll.
## What it is
A pixel-framed "updates" box for the top of a pixel-art site: a short welcome note, a dashed tip box that explains blurry sprites come from odd browser zoom and shows the visitor's actual zoom level live, and a two-button poll asking whether the phone layout works.
## Seen on
- [dollarchive.neocities.org](https://dollarchive.neocities.org): under an Updates heading, a welcome note warned that blurry pixel art means the browser zoom is off and asked for feedback on the new phone layout. Ours is an original rebuild of the idea, with our own code, art and text.
## Anatomy
- `.ik-pixel-zoom-notice`: the framed box (root, holds the tokens); gets `--blurry` when zoom is fractional.
- `__bar`: title bar with `__icon` (inline SVG pixel bell) and the blinking `__new` badge.
- `__body`: holds `__note`, the `__tip` box (`__tip-text`, live `__zoom` chip) and the `__ask` poll (`__ask-text`, `__votes` with `__vote` buttons, `__thanks` reply).
## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | box background |
| `--ik-ink` | body text colour |
| `--ik-border` | frame, title bar and button colour |
| `--ik-bar-ink` | title bar text colour |
| `--ik-accent` | offset shadow, NEW badge and focus ring |
| `--ik-warn-bg` | tip box background |
| `--ik-warn-ink` | tip box text and dashed border |
| `--ik-ok-bg` | zoom chip background when crisp |
| `--ik-ok-ink` | zoom chip text when crisp |
| `--ik-font` | body font stack |
| `--ik-mono` | title, chip and button font stack |
| `--ik-pixel` | pixel size for borders, icon and shadow |
| `--ik-speed` | NEW badge blink period |

Slots: heading text, welcome note, pixel tip text, feedback question, vote button labels, thank-you replies. Optional `data-ik-base-ratio` on the root sets the device pixel ratio that counts as 100% (default 1).
## Behaviour
On load and on every resize (browser zoom fires resize) the script reads `devicePixelRatio`, writes the zoom percentage into the chip and marks it crisp or blurry; whole-number ratios count as crisp. The poll buttons set `aria-pressed`, show a reply and remember the choice in `localStorage` under `ik:pixel-zoom-notice:vote`. With reduced motion the NEW badge stops blinking and the chip no longer bumps when it changes.
## Accessibility
Real `<button>` elements with a visible focus ring and `aria-pressed`; the zoom chip and the thank-you line are `aria-live="polite"`; the icon is decorative and hidden; text meets 4.5:1 contrast; the badge blinks slower than once a second and stops under reduced motion.
## Remix ideas
- "Make it a green-on-black terminal bulletin with a blinking cursor instead of the NEW badge."
- "Turn it into a lace-edged pastel announcement card with a heart icon for a kawaii doll site."
- "Swap the poll for a tiny 'which sprite next?' vote with three pixel thumbnails."
