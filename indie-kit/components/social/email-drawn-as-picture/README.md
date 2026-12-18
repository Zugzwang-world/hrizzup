# Email drawn as a picture
An email address painted onto a canvas like a hand-stamped airmail label, with copy and open-mail buttons, so scrapers find no text.
## What it is
Spam harvesters look for text that looks like an address. This card draws the address into a `<canvas>` with a little hand wobble, ink specks and a crooked underline, inside an airmail-striped card. Two buttons let a person who can't read the picture still copy the address or open their mail app.
## Seen on
Observed on [zumi.neocities.org](https://zumi.neocities.org/): the contact email is shown as a picture instead of text. Ours is an original rebuild of the idea; the address in the demo is a made-up one on a reserved example domain.
## Anatomy
- `.ik-email-drawn-as-picture` - root card, holds tokens and the split address (`data-ik-user`, `data-ik-host`)
- `__stamp` - the decorative postage stamp
- `__title`, `__lead` - heading and intro
- `__figure`, `__canvas`, `__caption` - the painted address
- `__actions`, `__btn` - copy and open-mail buttons
- `__status` - polite message line
## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-paper`, `--ik-label`, `--ik-label-edge` | card and label colours |
| `--ik-ink` | the address ink (read by the script) |
| `--ik-stripe-a`, `--ik-stripe-b` | airmail border stripes |
| `--ik-button`, `--ik-button-text` | button colours |
| `--ik-stamp` | stamp and underline (read by the script) |

Slots: heading, lead, caption, and the two address parts. Changing colour tokens after load needs a refresh, since the canvas is painted once.
## Behaviour
On load the script joins the two address parts, shrinks the type until it fits, draws each letter with a small tilt and offset, and adds specks. Copy uses the clipboard if the browser allows it. "Open mail app" navigates to a `mailto:` link built at click time. Nothing is stored and nothing animates.
## Accessibility
The canvas is an image with a label; it does not carry the address, so use the buttons for access. Buttons are real and keyboard operable. Do not rely on this alone as the only way to contact you: offer a form too.
## Remix ideas
- A pixel-font version with chunky square letters on a green phosphor screen.
- A sticky-note scribble in marker pen on yellow paper.
- A luggage-tag with the address "printed" on a punched label.
