# ASCII art banner
A big banner drawn out of plain characters that rescales its font size so it always fills its box.

## What it is
Classic text-mode lettering: each letter is a 5 x 7 bitmap drawn with `#`, `@` or `o` characters inside a `<pre>`. The script measures the box, works out how wide the banner is in columns, and sets a font size to fit exactly, so it stays crisp from a phone to a monitor. The demo prints onto greenbar fanfold paper and lets you retype the second line, switch ink style and "print again".

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/) - ASCII banner at the top beside a system-info panel.
- [exo.pet](https://exo.pet/) - Large block-character ASCII logo as footer.
- [freckleskies.neocities.org](https://freckleskies.neocities.org/home) - Code-block ASCII banner serving as the page title.

## Anatomy
- `.ik-ascii-art-banner` - root (the paper), holds tokens and `data-ik-style` (`solid`, `shadow` or `dots`)
- `__box` - the clipping box a banner scales to fit
- `__art` - the `<pre>` that receives the drawn characters; `data-ik-text` is its words; `__art--live` is the one tied to the input
- `__input`, `__styles`, `__btn` (`data-ik-style`), `__print` - optional controls
- `__top`, `__sheet`, `__note`, `__controls` - the paper around it

## Customise
| Token | Controls |
|---|---|
| `--ik-ink` | ink colour of the banner and text |
| `--ik-paper`, `--ik-bar` | paper and green stripe colours |
| `--ik-band` | height of one stripe |
| `--ik-hole`, `--ik-edge` | tractor strip colours |
| `--ik-accent` | print button colour |
| `--ik-font` | monospace font (it must be monospace) |

Slots: `data-ik-text` on each banner; supported characters are A-Z, 0-9 and `! ? . , - : ' + *`; add more by adding a 7-row string to `FONT` in `script.js`.

## Behaviour
The script builds the banner rows from the bitmap font in the chosen style, writes them into the `<pre>` and sizes the font to the box using a ResizeObserver (a window resize listener if that is missing). Typing in the input redraws the live banner; style buttons redraw both. "print again" reveals the rows one at a time. Nothing is stored. With reduced motion the print button does nothing animated, since the page is already printed.

## Accessibility
Each banner is `role="img"` with an `aria-label` holding the plain words, so screen readers do not read out hash characters. Controls are native with visible focus. The ink is dark blue on pale paper for strong contrast; the print animation is slow (about 11 rows a second).

## Remix ideas
- Green-on-black terminal splash with a blinking block cursor after the banner.
- A BBS-style login screen where the banner uses box-drawing characters.
- A "now playing" marquee that redraws the banner with each new song title.
