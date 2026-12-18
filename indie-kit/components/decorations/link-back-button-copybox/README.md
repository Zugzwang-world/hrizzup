# Link-back 88x31 button with copy box
A single pixel-bevelled 88x31 site button, shown big, with a colour picker and a ready-to-paste link snippet.

## What it is
The "link to me" corner of a personal site: one proud 88x31 button in the main column, and a little box that hands visitors the HTML to put it on their own page. The button is drawn entirely in CSS and inline SVG, so it scales cleanly and restyles through tokens.

## Seen on
- [14-4ml.net](https://14-4ml.net/home.html): a single 88x31 site button sitting in the main column for linking back. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-link-back-button-copybox` - root, tokens and `data-ik-site`, `data-ik-url`, `data-ik-file`
- `__wall` - the dark display area with `__eyebrow` and `__size` captions
- `__friends` - a "friend's links page" preview: `__shelf` of six real-size `__mini` buttons (five invented neighbours plus `__mini--you`, which follows the picked colour through `data-ik-colour` and blinks its outline unless reduced motion is on), with a `__you` caption
- `__button` (+ `--night`, `--day`, `--ember`) - the 88x31 button with `__moth`, `__text`, `__name`, `__tag`
- `__panel` - the take-it box: `__title`, `__lead`, `__picker`, `__code`, `__copy`, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of everything |
| `--ik-unit` | one button pixel; the button is 88 x 31 of these |
| `--ik-btn-bg`, `--ik-btn-bg2` | button gradient |
| `--ik-btn-ink`, `--ik-btn-accent`, `--ik-btn-spot` | button text, name and moth colours |
| `--ik-panel`, `--ik-panel-ink` | take-it box colours |
| `--ik-light`, `--ik-dark` | bevel edges |
| `--ik-wall` | the display area colour |

Slots: the site name, URL and file name (`data-ik-*`), the button name and tagline, the lead text.

## Behaviour
Changing the colour swaps the button's modifier class and rewrites the snippet. The copy button uses the clipboard, with a select-and-copy fallback, and announces the result in a status line. Nothing is stored. No motion.

## Accessibility
The button has an accessible label, the code box has a visible label, the colour picker is a real radio group, and copy results are announced politely. Focus rings are visible.

## Remix ideas
- A pastel kawaii button with a heart and a bow, in three flavours.
- A green-phosphor terminal button with a blinking-free cursor block.
- A row of five buttons for a whole webring, each with its own copy box.
