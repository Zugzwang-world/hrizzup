# Echo title banner
A glowing banner heading followed by its own outlined, mirrored echo that sways gently beneath it.

## What it is
The site name said twice: once as a bright glowing heading, then again right under it as a hollow, upside-down echo that fades out like a reflection on water and slowly sways from side to side.

## Seen on
controlcoreangel.neocities.org (top of the home page: the site name shown twice in a row, as a banner heading and its echo). Our own code, art and text.

## Anatomy
- `.ik-echo-shadow-title` - root, holds the tokens
- `__main` - the real heading
- `__echo` - the mirrored outline copy, hidden from screen readers
- `__tag` - the small tagline under the banner

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the title and tagline |
| `--ik-bg` | banner background |
| `--ik-border` | banner border colour |
| `--ik-main-color` | title colour |
| `--ik-glow` | title glow and offset shadow |
| `--ik-echo-color` | outline colour of the echo |
| `--ik-tag-color` | tagline colour |
| `--ik-size` | title size |
| `--ik-drift-time` | how long one sway of the echo takes |

Put the same text in `__main` and `__echo`.

## Accessibility
The title is read once; the echo is `aria-hidden`. With reduced motion the echo does not sway.

## Behaviour
No script. The echo is flipped and faded with CSS and sways left and right forever; the title wraps and shrinks on small screens so nothing scrolls sideways.

## Remix ideas
- Swap the outline for a solid, dim echo to make a calmer reflection.
- Set `--ik-drift-time` long (20s) for a slow, sleepy sway.
- Use a different second line in the echo, like a nickname under the real name.
