# Latest release teaser
A kraft-paper "latest release" card with big drawn cover, linked title, a listen-elsewhere link and an eight-second preview button with a fuse meter.

## What it is
The front-page block that says "latest release. . ." with the cover, the linked title and a link to hear it somewhere else. We add a short in-page preview: press the button for eight seconds of a synthesized snippet, with a red meter filling as time runs out.

## Seen on
- [14-4ml.net](https://14-4ml.net/home.html): a "latest release. . ." block with cover, linked title and a listen-on-a-store link. Ours is an original rebuild of the idea, with an invented release and a drawn cover.

## Anatomy
- `.ik-latest-release-teaser` - root, tokens, `data-ik-seconds`
- `__kicker` - the "latest release" line
- `__cover` (inline SVG) and `__stamp`
- `__info`, `__title`, `__by`, `__blurb`
- `__actions` with `__listen` (link out) and `__snip` (preview button)
- `__meter`, `__status` - fuse bar and spoken countdown
- `__older` - links to older releases

## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-ink`, `--ik-line` | paper, text, borders |
| `--ik-link` | links |
| `--ik-stamp`, `--ik-meter` | accent colours |
| `--ik-cover` | cover size |
| `--ik-font`, `--ik-serif` | fonts |
| `--ik-snip-time` | meter duration (the script sets it from `data-ik-seconds`) |

Slots: all copy, the cover SVG, the melody in `script.js`, `data-ik-seconds` (default 8).

## Behaviour
The button starts a synthesized loop and a once-a-second countdown; at zero or on a second click it stops. Nothing is stored. With reduced motion the meter just appears full and the card is not tilted; the spoken countdown still runs.

## Accessibility
Real links and a toggle button, polite countdown, described cover art, visible focus, AA contrast.

## Remix ideas
- A vinyl sleeve with a record peeking out that spins during the preview.
- Pixel-art cover with a Game Boy style frame.
- Newspaper classified-ad styling: "NEW RELEASE, inquire within".
