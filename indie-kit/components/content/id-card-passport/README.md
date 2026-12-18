# ID card or passport
An open passport of an invented country: a data page with portrait and machine-readable lines, and a visa page you can stamp.

## What it is
A playful "about me" profile card. The data page holds the facts (name, birthplace, dates) and the facing page collects stamps, which you can use as a "places I have visited" or "badges earned" board.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-id-card-passport` - root with tokens
- `__book` - the cover colour and gold trim around two pages
- `__page--data`: `__country`, `__photo` (SVG plus `__ghost` sheen), `__fields` (a `dl`, with `__pair` rows), `__mrz`
- `__page--stamps`: `__visas` and `__field`, where script-made `__stamp` elements land (`--round`, `--oval` variants)
- `__controls` with two `__btn` buttons (`data-act` stamp and clear)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | label and data font stacks |
| `--ik-cover`, `--ik-gold` | cover colour and trim |
| `--ik-page`, `--ik-ink`, `--ik-label` | page, text and label colours |
| `--ik-guilloche` | security pattern |
| `--ik-sheen-time` | portrait sheen speed |

Slots: the country name, holder fields, portrait SVG, the two code lines. Port names and ink colours are arrays at the top of `script.js`.

## Behaviour
Each press adds a stamp with a random port, date, ink colour, shape, position and tilt; the page keeps the latest eight. Stamps are saved in `localStorage` under `ik:id-card-passport`. "New page" clears them. Reduced motion stops the foil sheen and the thump.

## Accessibility
The holder data is a semantic list readable in order; the machine-readable lines are hidden from screen readers because they repeat the fields. Buttons are native with strong focus rings.

## Remix ideas
- A school ID lanyard card with a barcode and a pastel photo frame.
- A fantasy guild membership booklet with wax-seal stamps.
- A space-station crew pass with a holographic strip.
