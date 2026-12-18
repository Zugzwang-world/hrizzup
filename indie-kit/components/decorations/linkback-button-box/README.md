# Link-back button box
A single blinking 88x31 site button on a "link to me" card, with zoom, freeze and a copy-the-code box.

## What it is
The simplest kind of web promotion: one small labelled button that other people can put on their own pages. The button is drawn entirely in CSS at its true 88 by 31 size, then scaled as a unit so it stays crisp enough to inspect. Underneath sits the snippet to paste.

## Seen on
[bisha.neocities.org](https://bisha.neocities.org/): one labelled site button holding an animated image, offered for linking back. Ours is an original rebuild of the idea, with our own art and code.

## Anatomy
- `.ik-linkback-button-box` - root and tokens
- `__title`, `__lead` - heading and intro
- `__stage`, `__frame`, `__size` - the dark display well
- `__button` - the 88x31 link: `__lamp`, `__word`, `__stars`, `__sheen`
- `__tools`, `__zoom`, `__pause` - view controls
- `__code`, `__copy`, `__msg` - snippet box and copy button
- `__fine` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | typefaces |
| `--ik-paper`, `--ik-ink`, `--ik-accent`, `--ik-line` | card colours |
| `--ik-btn-top`, `--ik-btn-bot` | button background |
| `--ik-neon-a`, `--ik-neon-b` | button lettering |
| `--ik-lamp` | lamp colour |

Slots: the two words, the snippet text, `data-ik-zoom` (1 to 3).

## Behaviour
Zoom buttons scale the whole button; the script lowers the zoom when the card is too narrow. "Freeze the blinking" stops the lamp, stars and sheen and remembers the choice in `localStorage` under `ik:linkback-button-box:frozen`. Copy uses the clipboard when allowed, otherwise selects the code for manual copying. Reduced motion starts frozen.

## Accessibility
The button is an ordinary link with a label. Controls are real buttons with `aria-pressed`. The copy result is announced in a status region.

## Remix ideas
- A pastel kawaii button with a cloud and a pixel heart.
- A grey Windows-style push button with a tiny floppy disk icon.
- A rotating set of three buttons, one per site mood.
