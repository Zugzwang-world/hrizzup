# Two banners with a hotlink note
Two link-back banners in different sizes, a polite "don't hotlink" note, and a switch that shows what a hotlinker would see.

## What it is
A small "link to me" window that offers two wide banners drawn in pure CSS (200x40 and 300x60, shown at 1.5x), with a sticky note asking people to save the image to their own host instead of linking to yours. Flip the switch to see the angry replacement banner a hotlinker would get, and use the button to copy sample link code.

## Seen on
Inspired by two link-back banner images with a polite do-not-hotlink note on [seafare.neocities.org](https://seafare.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-two-banners-hotlink-note` - root and tokens; gets `is-hotlinked` when the switch is on
- `__bar`, `__body` - the window title bar and its content
- `__note` - the sticky note
- `__banners` holding two `__item` figures; each `__banner` link has a `__face` (`__sun` or `__palm`, `__name`) and a hidden `__scold`
- `__row` - `__switch` checkbox and `__copy` button; `__status` - live message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | text fonts |
| `--ik-win`, `--ik-win-light`, `--ik-win-dark` | window face and bevel |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-ink` | text colour |
| `--ik-sun-a`, `--ik-sun-b` | sun gradient |
| `--ik-grid` | floor of the second banner |
| `--ik-note` | sticky note colour |
| `--ik-zoom` | banner magnification |

Slots: the note text, each banner's name, size caption and link, and the sample code string in the script.

## Behaviour
The checkbox toggles the `is-hotlinked` class, which reveals the red scolding overlay on each banner. Copy banner code writes a sample snippet to the clipboard, or prints it in the status line if copying is blocked. Nothing is stored. The zoom shrinks on small screens; reduced motion removes the hover lift.

## Accessibility
Banners are links with labels that include their sizes. The switch is a real checkbox with a visible label and focus ring. Status messages are announced politely.

## Remix ideas
- A pastel version where the scolding is a pouting cartoon cloud.
- A sticker on a laptop lid with the note written in marker.
- A museum placard version: "Please do not touch the exhibit."
