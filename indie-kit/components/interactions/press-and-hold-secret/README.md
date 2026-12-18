# Press-and-hold secret
Hold a wax seal to charge a ring; keep holding long enough and a hidden letter is revealed. Let go early and it drains away.

## What it is
A long-press reveal that feels like breaking a seal. The ring fills while you hold, the seal trembles harder as it nears full, and at 100% it cracks open to show the secret message. Works with a mouse, a finger or a held key.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-press-and-hold-secret` - root; `data-ik-hold` is the hold time in ms and `data-state` is `idle`, `holding` or `open`
- `__letter`, `__sealed` - the letter and its sealed envelope face: `__postage` (`__stamp`, `__postmark`), `__address` and `__note`
- `__secret` - the hidden message (`hidden` until revealed)
- `__wrap`, `__ring`, `__track`, `__arc` - the SVG progress ring
- `__seal`, `__crest`, `__word` - the wax-seal button
- `__bar`, `__fill` - a linear progress bar for the same value
- `__help`, `__reset` - instructions and a "seal it again" button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-parchment` | paper colour |
| `--ik-ink` | text colour |
| `--ik-wax`, `--ik-wax-light`, `--ik-wax-dark` | seal body, highlight and shadow |
| `--ik-ring`, `--ik-glow` | progress ring and its glow |

The script writes `--ik-charge` (0 to 1) on the root; use it to drive any other style. Slots: the title, the envelope address and note, secret text and the crest glyph.

## Behaviour
While held (pointer or Space/Enter), charge grows at 1 / `data-ik-hold` per millisecond; on release it drains twice as fast. The animation loop runs only while charge is changing. At full charge the letter is revealed and a reset button appears. Nothing is stored. With reduced motion the seal does not tremble or tilt; the ring and bar still show progress, because they are information.

## Accessibility
The seal is a real button operated by holding Space or Enter, and the same progress is exposed as a `role="progressbar"` with a live value. The secret text is `aria-live` so it is announced when revealed, and focus moves to the reset button. Touch uses pointer capture and blocks the long-press menu on the seal only. Nothing flashes.

## Remix ideas
- A neon arcade "hold to continue" button with a pixel countdown ring.
- A spooky grimoire where holding a rune draws blood-red lines before it opens.
- A cosy gift tag where holding a ribbon unties it to reveal a recipe.
