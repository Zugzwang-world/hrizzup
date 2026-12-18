# LCD handheld header banner
A site header drawn as a chunky pocket console in CSS: the title boots onto a green LCD screen and a real power switch turns it off and on.

## What it is
A masthead for any games, toys or collecting site. The whole banner is the front of an invented handheld, the Brickette: grey shell, D-pad, two round buttons, a speaker grille and a bezel around a four-green screen. The site's name drops onto the screen like a start-up logo, with a blinking "press start" line beneath. Drawn entirely with CSS, no images.

## Seen on
- [thegameboyabyss.neocities.org](https://thegameboyabyss.neocities.org): a handheld-themed picture banner stands in for the masthead at the top of the page. This rebuilds the idea as drawn, restylable art with the title on the screen; the console, its name and the text are invented.

## Anatomy
- `.ik-lcd-handheld-banner`: the shell, a grid that holds every part.
- `__power` with `__led` and `__power-label`: the power switch button.
- `__pad`: the D-pad, drawn with gradients.
- `__bezel` with `__bezel-text`: the dark surround and its printed caption.
- `__screen` with `__boot`, `__title`, `__sub`, `__press`: the LCD and its text.
- `__ab`: the two round buttons.
- `__maker`: the printed maker name.
- `__grille`: the speaker slots.
- `--off`: modifier the script adds when the power is off.

## Customise
| Token | What it sets |
|---|---|
| `--ik-shell` | console shell colour |
| `--ik-shell-dark` | shell shading and grille |
| `--ik-bezel` | screen surround |
| `--ik-lcd` | lit screen green |
| `--ik-lcd-off` | unlit screen green |
| `--ik-ink` | outlines and screen text |
| `--ik-berry` | A and B buttons and focus ring |
| `--ik-led` | power light |
| `--ik-font-title` | screen text font |
| `--ik-font-label` | printed labels font |
| `--ik-boot` | length of the boot drop |

Slots: site title, subtitle, press-start line, bezel caption, maker name. Add `data-ik-start="off"` on the root to start with the screen dark.

## Behaviour
- The power button toggles `aria-pressed`, lights or darkens the LED and adds or removes `ik-lcd-handheld-banner--off`, which dims the screen and hides its text.
- Switching back on replays the boot drop. Nothing is stored.
- Reduced motion: no boot drop, no blinking line, no screen fade; the title simply appears.

## Accessibility
The power switch is a real button with a visible dashed focus ring and `aria-pressed`. The drawn parts are `aria-hidden`; the title stays in the page (only faded out) when the screen is off, so screen readers always find the site name. The "press start" line blinks once a second, well under the flashing limit.

## Remix ideas
- "Make it a translucent purple console with a backlit cyan screen and a glowing title."
- "Turn the shell into a pocket calculator with a seven-segment LCD that spells the site name."
- "Give it a tiny start-up chime that plays only when the power switch is clicked, synthesized with WebAudio."
