# Pink stamp-wall column
A pink fan hub with walls of fanlisting stamps and 88x31 style buttons.

## What it is
A starter home page for a fan site: decorative trim, text nav, tagline between roses, profile, favourites, thirty stamps, forty buttons, a link-back button with copyable code and a tiny music player.

## Seen on
[gyarutobii.neocities.org](https://gyarutobii.neocities.org): borrows the single pink column, the stamp and button walls and the copy-code own button. All art and words are our own.

## Anatomy
- `__trim` - row of twelve identical icons (`pixel-icons-set`)
- `__nav` - six text links (`navbar-button-row`)
- `__tagline` - rose-flanked tagline (`divider-lace-ribbon`)
- `__profile`
- `__favourites` - labelled lists (`favourites-media-shelf`)
- `__stamps` - thirty stamps (`cliques-fanlistings`)
- `__own` - own button with copy code (`link-back-button-code`)
- `__buttons` - forty buttons (`button-wall-88x31`)
- `__music` - synthesized player
- `__credits`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | panel and section colours |
| `--ik-text`, `--ik-accent`, `--ik-accent2`, `--ik-border` | text, accents, borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-stamp-size` | stamp width |

Slots: stamp names, button labels, the code in the textarea.

## Behaviour
Copy uses the clipboard (or selects the text). Play starts a short WebAudio lullaby only after a click, pauses when the tab hides. Every seventh button twinkles; reduced motion stops it.

## Accessibility
Real controls, labelled fields, visible focus, one column at 320px.

## Remix ideas
- Mint and cream palette for a cosy cat fan site.
- Black-and-red alt look with skull stamps.
- Blue ocean theme with shell trim.
