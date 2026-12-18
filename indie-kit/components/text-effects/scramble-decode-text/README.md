# Scramble / decode text
Lines of text that start as random characters and lock into the real words one letter at a time.

## What it is
A "decrypting" effect: every character flickers through random glyphs, then settles on the right letter, left to right with some jitter. The demo is a green-phosphor radio terminal with a signal meter, a re-decode button, a garble button and a speed slider.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scramble-decode-text` - root, holds tokens and `data-ik-speed`, `data-ik-glyphs`
- `__scramble` - any element whose text should decode (the script builds the letters inside it)
- `__ch` and `__ch--wild` - one letter; `--wild` while it is still random
- `__sr` - plain text copy for screen readers
- `__signal`, `__meter`, `__meter-fill`, `__percent` - optional progress readout
- `__controls`, `__btn` (`data-ik-action="decode"` or `"garble"`), `__range` - optional controls

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font (use a monospace one so letters do not jump) |
| `--ik-screen` | screen background |
| `--ik-glow` | settled text colour |
| `--ik-dim` | colour of letters still random |
| `--ik-case`, `--ik-case-edge` | the casing around the screen |
| `--ik-warn` | accent colour |
| `--ik-scan` | scanline strength |

Slots: any text inside `__scramble`; `data-ik-glyphs` (characters used while scrambling); `data-ik-speed` (1 to 4).

## Behaviour
On load the script gives each letter a start and end frame and runs a roughly 30 fps loop with `requestAnimationFrame`, swapping random glyphs until each letter's end. It stops itself when everything has settled and does nothing while the tab is hidden. "garble" scrambles the page again and holds it. Nothing is stored. With reduced motion the text appears decoded at once.

## Accessibility
The readable text is a hidden copy in `__sr`; the animated letters are `aria-hidden`. Buttons and the slider are native controls with visible focus. Colours keep at least 4.5:1 contrast, and there is no flashing of large areas.

## Remix ideas
- A spy-film dossier in typewriter ink where classified lines "decode" on hover.
- A shop sign that decodes its opening hours when the page scrolls into view.
- Emoji-only glyph set that settles into a kawaii greeting.
