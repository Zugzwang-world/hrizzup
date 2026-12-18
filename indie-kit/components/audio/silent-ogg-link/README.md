# Silent ogg link
An ambient sound that hides behind one ordinary text link in a page footer: no player, no controls, just a filename.

## What it is
A zine page whose last line is a link to `night-rain-loop.ogg`. Click it and a quiet rain-and-drone loop begins; click again and it fades. The only sign it is playing is that the link changes colour, breathes slowly and gets "(on)" added to its name.

## Seen on
[lainzine.org](https://lainzine.org/): a link to an ogg file with no visible player markup. Ours is an original rebuild of the idea, with a synthesized sound standing in for the file.

## Anatomy
- `.ik-silent-ogg-link` - root, the zine page
- `__masthead`, `__issue`, `__title`, `__sub` - header
- `__cols`, `__col` - contents and editor's note
- `__footer` - holds `__ambient` with the `__link` (`data-ik-play`) and `__small`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | page font |
| `--ik-bg`, `--ik-text`, `--ik-dim` | page, text, quiet text |
| `--ik-accent` | title and playing link |
| `--ik-line` | borders |
| `--ik-pulse-time` | how slowly the playing link breathes |

Slots: the link's filename text and the page content.

## Behaviour
First click creates the audio (noise through a band-pass filter plus a slow 55 Hz drone) and fades it in over two seconds; the second click fades out and stops. Nothing is stored. For a real file, replace the script with a plain `<a href="night-rain-loop.ogg">`. With reduced motion the fade-in is near instant and the link does not breathe.

## Accessibility
A real link with `aria-pressed`; the state is in the link text, not just colour. Sound is opt-in and never starts by itself.

## Remix ideas
- A cottagecore footer link: "wind in the orchard.ogg" in handwriting.
- A vaporwave page where the ambient link is a lone pink hyperlink in a huge empty sky.
- A set of three ambient links (rain, train, kettle) that cross-fade when switched.
