# Follow icon footer strip
A footer row of seven chunky pixel-bevel icon buttons (feed, mail, shop, audio, social, video, photos) with a caption line that explains the one you point at.

## What it is
The "find me elsewhere" strip at the bottom of a page. Each icon is an inline SVG on a beveled tile with its own colour; hovering or focusing one lifts it and writes a one-line description underneath.

## Seen on
Observed on [14-4ml.net](https://14-4ml.net/home.html): a footer row of small icons for RSS, mail, a music shop, audio hosting, a social feed, video and photos. Ours is an original rebuild of the idea, with invented labels and our own drawings.

## Anatomy
- `.ik-follow-icon-footer-strip` - root footer and tokens
- `__lead` and `__cursor` - the prompt line
- `__row` and `__btn` (`--feed`, `--mail`, `--shop`, `--audio`, `--sky`, `--video`, `--photo`) - the tiles
- `__svg`, `__label` - icon and visible name
- `__tip` - caption that follows hover and focus

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-bg`, `--ik-text`, `--ik-border` | strip colours |
| `--ik-tile` | icon tile size |
| `--ik-c-feed` ... `--ik-c-photo` | each icon's colour |
| `--ik-hop` | hover lift speed |

Slots: lead line, each link's label and target, the captions (`LINES` in `script.js`).

## Behaviour
The script only updates the caption on hover and focus. Nothing is stored. Reduced motion stops the cursor blink and the hover lift transition.

## Accessibility
Every icon is a real link with a visible text label; SVGs are `aria-hidden`; focus shows a white outline; the caption is a polite live region.

## Remix ideas
- Round glossy glass buttons for a Y2K footer.
- Black-and-white mono icons in a minimal one-line footer.
- Tiny kawaii faces for each icon, with bouncing on hover.
