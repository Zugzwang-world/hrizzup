# Four avatar about strip
An "about me" paragraph above a film strip of four captioned pixel avatars, the first of which is clickable.

## What it is
A friendly about block where the owner shows four versions of themselves: a real portrait and three alter egos, each with a hand-written caption. Only the first avatar is a link (dashed outline, "psst" hint in the text). In the demo it opens a speech bubble; on a real site point it at a bigger profile page.

## Seen on
Inspired by the about block with four captioned avatar images on [pirahxcx.neocities.org](https://pirahxcx.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-four-avatar-about-strip` - root and tokens
- `__title`, `__text` - heading and paragraph
- `__strip` - the film strip list; each `__frame` holds a `__pic` (a link for the first, a span for the rest) and a `__caption`
- `__bubble` - the speech bubble opened by the first avatar

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and handwritten fonts |
| `--ik-paper`, `--ik-ink` | page and text colours |
| `--ik-accent` | heading and clickable outline |
| `--ik-film`, `--ik-film-hole` | strip colour and sprocket holes |
| `--ik-frame` | white border around each avatar |
| `--ik-pic-size` | avatar size |

Slots: the paragraph, each avatar (inline SVG, or swap in an `img`), its caption, and the bubble text.

## Behaviour
Clicking the first avatar toggles the bubble and its `aria-expanded` state. Nothing is stored. Hover tilts the clickable avatar; reduced motion removes the tilt.

## Accessibility
The avatar link has an expanded state tied to the bubble; the three static avatars are not focusable. Captions are real text on a dark strip at high contrast.

## Remix ideas
- A Polaroid wall with tape and slightly rotated frames.
- A trading-card row with stats on the back.
- A pastel sticker sheet where the clickable avatar wiggles.
