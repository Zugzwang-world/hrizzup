# Label maker tape
A toy label maker that prints embossed tape strips.

## What it is
Type up to 24 characters, pick a tape cartridge and press PRINT: a strip with raised letters slides into the tray. Strips can be peeled off one at a time or all at once. It is also a pattern for any "tag" or "label" look in a page.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-label-maker-tape` - root, tokens, `data-ik-max`
- `__device` - the red label maker: `__brand`, `__screen`, `__input`, `__carts` with `__cart--navy|clear|sun|red`, `__print`, `__clear`, `__slot`
- `__tray` - holds `__list` and `__hint`
- `__label` (`--navy`, `--clear`, `--sun`, `--red`) - one tape strip with its text and a peel button

## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-body-dark`, `--ik-body-light` | the device |
| `--ik-lcd`, `--ik-lcd-ink` | the text screen |
| `--ik-tape-navy`, `--ik-tape-clear`, `--ik-tape-sun`, `--ik-tape-red` | tape colours |
| `--ik-tray`, `--ik-ink` | tray and text |
| `--ik-font` | typewriter face |

Slots: the pre-printed labels, brand line and `data-ik-max`. The raised look is a pair of opposing text shadows on `__label > span`.

## Behaviour
Submitting the form adds a label to the top of the list (text is upper-cased and trimmed to 24 characters) and drops the oldest past the maximum. The peel button removes one label; "Clear all" empties the tray. Nothing is stored. The print animation wipes the strip in from the left, and is disabled for reduced motion.

## Accessibility
Labelled controls, full keyboard use, a polite live list and per-label peel buttons that name their label. Tape text is at least 4.5 to 1 on every colour.

## Remix ideas
- Embosser-style black tape with white dots-and-dashes lettering for a mechanic's garage page.
- Pastel stickers for a bullet-journal tag set.
- Glossy 2000s rounded label plates with a cut-corner.
