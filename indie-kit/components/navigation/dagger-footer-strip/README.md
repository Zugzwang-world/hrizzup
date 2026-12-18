# Dagger footer strip
Footer strip of links each led by a dagger mark, with a copyright note and a pixel-art divider along the bottom.

## What it is
A small gothic footer: three italic links, each introduced by a rose-red dagger that flips over on hover, a typewriter copyright line, and a divider made from tiled CSS gradients that reads like a row of pixel diamonds between two rails.

## Seen on
- [sweetheartmemory.neocities.org](https://sweetheartmemory.neocities.org/home): a footer strip of links marked with dagger symbols above a pixel-art divider.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-dagger-footer-strip` - root footer with the tokens
- `__nav` / `__list` - the labelled nav and its list
- `__link` - each link; `aria-current="page"` marks the current one
- `__mark` - the dagger, hidden from screen readers
- `__note` - the small print
- `__divider` - the pixel divider

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | link font |
| `--ik-bg`, `--ik-border` | footer face and top rule |
| `--ik-text`, `--ik-link`, `--ik-hover` | text colours |
| `--ik-mark` | dagger and underline accents |
| `--ik-pixel-a`, `--ik-pixel-b` | divider colours |
| `--ik-pixel-size` | divider pixel size |
| `--ik-gap` | space between links |

Slots: the links, the note, and the dagger character itself (swap for a star or heart).

## Behaviour
Pure CSS. Hover or focus flips the dagger and draws a wavy underline. No script, nothing stored. Reduced motion removes the flip.

## Accessibility
Real links in a labelled nav. The decorative daggers are hidden from assistive tech. The current page is shown by a double underline and an extra dagger, not by colour alone. Focus shows a dashed outline.

## Remix ideas
- Hearts instead of daggers on a pastel pink footer with a lace divider.
- A terminal footer with `[guestbook]` brackets and a dashed ASCII rule.
- A beach theme with shell marks and a wavy pixel-water divider.
