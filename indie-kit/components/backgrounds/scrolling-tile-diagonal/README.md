# Diagonal scrolling tile
A pixel-heart wallpaper tile that slides endlessly corner to corner, with a slower oversized layer drifting the other way and a pause button.

## What it is
The classic moving page wallpaper. A 64 pixel tile, drawn as inline SVG rectangles inside a data URI, repeats across the page; animating `background-position` by exactly one tile makes the loop seamless. A second copy at double size, faded and sliding the opposite way, adds depth.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-scrolling-tile-diagonal` - root and tokens
- `__layer--front` and `__layer--back` - the two sliding wallpapers
- `__card` - sample card: `__title`, `__text`, `__nav`, `__pause`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-back` | colours behind the tiles |
| `--ik-tile` | tile size (the slide distance follows it) |
| `--ik-speed` | seconds for one tile to pass |
| `--ik-ink`, `--ik-card` | card text, outline and fill |
| `--ik-accent`, `--ik-accent-2` | trim and link chips |

The tile art itself lives in the `url("data:image/svg+xml,...")` in `style.css`; change its `fill` values (write `#` as `%23`) or replace the shapes to change the picture. Slots: card text and links.

## Behaviour
The pause button toggles a class that sets `animation-play-state: paused` and remembers the choice in `localStorage` under `ik:scrolling-tile-diagonal`. Reduced motion removes the animation altogether.

## Accessibility
The wallpaper is `aria-hidden`. Card text is dark purple on near-white. The button is a native `button` with `aria-pressed`. Motion is slow; the pause button is there for anyone who finds it distracting.

## Remix ideas
- Pixel stars on midnight blue sliding upward for a space diary.
- Checked picnic cloth drifting left, with a stitched-border card.
- Tiny pizza slices and skateboards for a sk8 zine, scrolling faster.
