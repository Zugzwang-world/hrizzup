# Currently playing (cartridge card)
A 'playing right now' card with a pixel game cartridge, a first-time sticker, a blinking power light and a blank line still to fill in.

## What it is
The fan-site status box for whatever game is in the console this week: a chunky drawn cartridge, the game's name, a tilted "first time playing!" sticker, a quick note and one honest blank still waiting to be filled in.

## Seen on
- [wackyworkbench.neocities.org](https://wackyworkbench.neocities.org): a 'playing right now' entry in the 'currently' section, naming a console game, marked as a first play, with a picture and an unfilled placeholder line. Ours is an original rebuild of the idea, with our own art and words.

## Anatomy
- `.ik-currently-playing-cartridge-card` - root, holds the tokens
- `__heading` - the bar on top, with the `__led` power light
- `__body` - wraps the picture and the text, wrapping on narrow screens
- `__cart` - the cartridge drawn in CSS, with its `__label` and `__grip`
- `__info` - `__title`, `__platform`, `__sticker`, `__notes` and the `__blank` line with its `__line`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole card |
| `--ik-card-bg`, `--ik-card-border` | card background, border and heading bar |
| `--ik-heading-color`, `--ik-text`, `--ik-muted` | heading, body and placeholder text |
| `--ik-cart-body`, `--ik-cart-label` | the cartridge shell and its label |
| `--ik-sticker-bg`, `--ik-sticker-color` | the first-time sticker |
| `--ik-led` | the power light |

Slots: the heading text, game title, platform line, sticker text, notes line and the placeholder line.

## Behaviour
No script. The power light pulses slowly; everything else is still. Change the text by hand whenever the game changes, or delete the sticker once it isn't a first play any more.

## Accessibility
The cartridge is decorative and `aria-hidden`; the heading names the section. The light pulses slowly (well under three times a second) and stops with reduced motion. Text is real text at high contrast.

## Remix ideas
- A handheld screen in pea-green instead of the cartridge, for a pocket-console vibe.
- Stack three cards for "playing", "reading" and "listening".
- Swap the sticker for "100% complete!" and fill in the blank line when you finish.
