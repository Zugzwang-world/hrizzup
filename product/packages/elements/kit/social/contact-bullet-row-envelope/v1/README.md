# Contact row with envelope
Six bullet-separated links to socials and a shop in one wrapping row, plus an email line with an envelope icon that opens on hover.
## What it is
A tidy contact card for an artist's home page. The links sit in a single centred line with pink bullets between them and wrap neatly on small screens. Below a dotted rule is the email line: an inline SVG envelope whose flap flips open and lets a letter peek out when the address is hovered or focused.
## Seen on
Observed on [plasticdino.net](https://plasticdino.net/): a horizontal row of six bullet-separated text links to socials and a shop, with an email line beside an envelope icon. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-contact-bullet-row-envelope` - root card, holds tokens
- `__title` - small caps heading
- `__row` - the `<ul>` of six links; bullets come from `li + li::before`
- `__mail` - the email line, holding the envelope (`__icon`, `__body`, `__fold`, `__flap`, `__letter`), `__lead` and `__addr`
## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the typeface |
| `--ik-paper`, `--ik-ink` | card colour and the ink used for text, border and shadow |
| `--ik-link`, `--ik-link-hover` | link colours |
| `--ik-bullet` | bullet colour |
| `--ik-envelope`, `--ik-envelope-flap` | envelope colours |
| `--ik-open-time` | flap speed (0.15s to 0.8s) |

Slots: the title, any number of links in the list, the lead-in and the email address (change it in the `href` too).
## Behaviour
No script. Links underline on hover and for the current page; the envelope opens on hover or keyboard focus. Reduced motion shows the same states without animation.
## Accessibility
Links are real anchors in a list; the current page uses `aria-current`; the bullets are CSS so they are not announced; the envelope is hidden from assistive tech. Focus rings are dashed and clear.
## Remix ideas
- A newspaper classified look: serif type, thin rules and a stamp-style envelope.
- Neon sign version on black, with bullets as small glowing dots.
- Stack the links vertically as a sticker column for a sidebar.
