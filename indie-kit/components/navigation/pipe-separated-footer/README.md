# Pipe separated footer
A plain one-line footer of text links split by pipe characters, with the current page in brackets.

## What it is
The most honest footer there is: underlined links in a typewriter font, divided by pipes, under a dashed rule. Hover flips a link to a black block like a photocopied label.

## Seen on
- [winter537.org](https://winter537.org/scromble.html): inline pipe-separated links at the end of the page (a playlist, a scrobble profile, shows attended, life, home).

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-pipe-separated-footer` - root footer with the tokens
- `__line` - the paragraph holding the links
- `__link` - a link; `aria-current="page"` brackets it
- `__pipe` - a separator, hidden from screen readers

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | type |
| `--ik-text`, `--ik-link` | text and link colours |
| `--ik-hover-bg`, `--ik-hover-text` | hover block |
| `--ik-pipe`, `--ik-pipe-space` | separators |
| `--ik-rule` | top rule |

Slots: the links, and the separator character (try a slash, a dot or a star).

## Behaviour
No script and no animation. The line wraps naturally; each link stays whole on a single line.

## Accessibility
The pipes are `aria-hidden`, so assistive tech reads only the links. The current page is marked with `aria-current`, brackets and bold. Visible focus outline.

## Remix ideas
- Swap pipes for small pixel stars on a night-sky page.
- Use a slash-separated breadcrumb feel for a documentation-style site.
- Put it in a lime-on-black terminal skin with a blinking cursor after the last link.
