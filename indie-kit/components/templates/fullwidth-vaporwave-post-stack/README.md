# Fullwidth vaporwave post stack
A glitchy, nostalgic blog home page on a neon perspective grid.

## What it is
A fullwidth-glyph title framed in brackets, two pipe-separated rows of links, then dated posts divided by gradient rules. Beside them sit a mixtape tracklist and a custom 404 card; the footer is a soundboard.

## Seen on
[fauux.neocities.org](https://fauux.neocities.org): borrows the fullwidth bracketed title, the two-row pipe nav and the stack of dated posts with odd extras (poll, hidden page, tracklist, sound links, glitch not-found). Original text and styling.

## Anatomy
- `__masthead` - wave line, title, tagline (`decorated-unicode-headings`)
- `__nav` - two rows of pipe-separated links (`navbar-button-row`)
- `__posts` - dated posts (`diary-journal-page`), including `__poll` (`poll-vote-widget`) and `__secret` / `__hidden` (`hidden-secret-link`)
- `__mixtape` - themed italic labels and artist - track lines (`mixtape-tracklist`)
- `__notfound` - glitch 404 card (`not-found-404`)
- `__footer` - soundboard buttons (`soundboard-buttons`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and boxes |
| `--ik-text`, `--ik-link` | text and links |
| `--ik-accent`, `--ik-accent-2` | pink and cyan accents |
| `--ik-border`, `--ik-grid` | outlines and grid lines |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: titles in fullwidth characters (add `data-text` copy), posts, poll options (keep `BASE` and `LABELS` in script in step), tracklist.

## Behaviour
Voting adds your vote to a made-up crowd and animates bars; it is remembered in `localStorage` under `ik:fullwidth-vaporwave-post-stack`. "[ go visible ]" reveals a hidden note. Soundboard buttons synthesize short sounds with WebAudio only when pressed.

## Accessibility
Real form controls, polite results, `aria-expanded` on the toggle. Reduced motion removes glitch and bar animation.

## Remix ideas
- Sunset-orange "city pop" skin with serif headings.
- Black-and-white zine version with typewriter text.
- Swap the mall for a lighthouse, a train station or a moon base.
