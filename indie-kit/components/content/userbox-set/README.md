# Userbox set
Ten wiki-style userboxes: small two-part badges with an icon cell and a one-line statement about the page owner.

## What it is
The little "This user ..." badges people stack on a profile page. Each is an icon cell beside a sentence, in its own colour pair.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [zhongvie.neocities.org](https://zhongvie.neocities.org/) - Chip row with flag or icon plus label: game dev, coffee, personality type.

## Anatomy
- `.ik-userbox-set` - one box and its tokens; add a modifier (`--tea`, `--cat`, `--html`, `--night`, `--lang`, `--rail`, `--retired`, `--gnome`, `--soup`, `--edits`) or make your own
- `__badge` - the icon cell (a glyph, emoticon or short code)
- `__text` - the statement

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | typeface |
| `--ik-badge-bg`, `--ik-badge-text` | icon cell |
| `--ik-bg`, `--ik-text` | text cell |
| `--ik-border` | frame |
| `--ik-badge-size` | icon cell size |

Slots: the glyph and sentence. To make a new box, copy one and set the four colour tokens in a new modifier.

## Behaviour
Static. Lay the boxes in any grid; the demo uses `ik-demo__boxes`.

## Accessibility
The sentence is real text with contrast of at least 4.5:1; the icon cell is hidden from screen readers.

## Remix ideas
- Pixel-art 88x31-style badges with dithered corners.
- Soft kawaii pill-shaped boxes with a heart cell.
- A dark terminal version where each box looks like a `[tag]`.
