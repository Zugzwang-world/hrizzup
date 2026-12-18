# Quote heart banner
A pink quote-of-the-day banner with a slowly beating heart and a button that cycles through invented film quotes.

## What it is
A small header banner for a sweet personal site: an SVG heart beats gently beside a "quote of the day" taken from a list of favourite film lines, and a button flips to the next one. All quotes, speakers and films are invented.

## Seen on
- [shoujolove.neocities.org](https://shoujolove.neocities.org): a pink heart picture beside a short uplifting quote credited to a film character, near the top of the home page.

## Anatomy
- `.ik-quote-heart-banner`: the dashed banner with a pink edge stripe.
- `__heart`, `__shine`: the inline SVG heart and its highlight.
- `__body`: the text column.
- `__label`: the small "quote of the day" line.
- `__quotes`, `__quote`: the list of quotes; each holds a `blockquote` and a `__cite` line.
- `__next`: the button that shows the next quote.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | banner background |
| `--ik-ink` | quote text and outlines |
| `--ik-rose` | heart, label and credit colour |
| `--ik-pink` | edge stripe and button hover |
| `--ik-line` | dashed border and hard shadow |
| `--ik-mint` | button background |
| `--ik-font-quote` | quote font |
| `--ik-font-hand` | label and button font |
| `--ik-radius` | corner rounding |
| `--ik-beat` | length of one heartbeat |

Content slots: the label text, the quotes list (add or remove `li.ik-quote-heart-banner__quote` items) and the button label. `data-ik-start` on the root picks which quote shows first (counting from 0).

## Behaviour
The script shows one quote at a time and moves to the next on each click, wrapping round at the end; with only one quote it hides the button. Nothing is stored. The heart beats every 2.4 seconds (two soft pulses) and each new quote fades in; reduced motion stops both and the button's hover tilt.

## Accessibility
The control is a real button with a visible rose focus ring. The quote list is a polite live region, so a screen reader reads the new quote after a click; hidden quotes use the `hidden` attribute and are skipped. The heart is decorative and hidden from assistive tech. Text meets 4.5:1 on the banner.

## Remix ideas
- "Make it a gothic version: black lace banner, a dark red heart and quotes from invented horror films."
- "Turn it into a pixel-art version with a box-shadow heart and a chunky 1-bit border."
- "Make it a cosy café chalkboard with chalk-white quotes and a steaming coffee cup instead of the heart."
