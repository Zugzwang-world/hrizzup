# Contact pipe row (library card)
Four outside links in a pipe-separated row, typed onto a ruled library catalogue card that explains each destination on hover.
## What it is
A catalogue card in a wooden drawer. The title reads like a catalogue entry, and the four links (own website, a serial-reading site, two social profiles) run along one typed line divided by pipes. Hovering or tabbing to a link types a one-line description of where it leads underneath, and a few due-date stamps finish the joke.
## Seen on
Observed on [knifebeetle.neocities.org](https://knifebeetle.neocities.org/): four outside links in one row separated by pipe characters. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-contact-pipe-row-quartet` - root card with ruled paper
- `__tab`, `__title` - call-number tab and entry heading
- `__row`, `__link`, `__pipe` - the links and their pipe separators
- `__hint` - the status line the script fills
- `__stamps` - decorative date stamps
## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the typewriter face |
| `--ik-card`, `--ik-ruling`, `--ik-margin-line` | paper, lines and red rule |
| `--ik-ink` | text colour |
| `--ik-link`, `--ik-link-hover` | link colours |
| `--ik-pipe` | pipe colour |
| `--ik-stamp` | stamp colour |

Slots: the call number, title, each link's text and `data-ik-hint`, the stamp texts. Add or remove links with their pipes.
## Behaviour
On hover or focus the script shows `link text: hint` in the hint line, and restores the default sentence when the pointer or focus leaves. No storage, no animation.
## Accessibility
Pipes are `aria-hidden`; the hint line is a polite live region; links are keyboard reachable with a strong outline; ink on card has high contrast.
## Remix ideas
- A terminal prompt where the pipes are real shell pipes between commands.
- A museum wall label in white-cube minimal style.
- A cassette J-card with the links written in marker down the spine.
