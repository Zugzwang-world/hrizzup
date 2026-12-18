# Figure shelf by size
A plain page of small pixel pictures grouped under bare headings, each run sorted from smallest to largest, with a tag line for the one you click.

## What it is
A collector's page with no decoration beyond headings: each size class (itty bitty, small gifs, blinkies, barriers, stamps, bumperstickers, large gifs) is a heading followed by a wrapped run of pictures. The pictures are generated pixel art (mirrored blob creatures, stamps with perforated edges, lettered blinkies and bumperstickers, little night landscapes), so the demo ships no image files.

## Seen on
[liedown1.neocities.org](https://liedown1.neocities.org/figures.html): A figures page where plain headings (blinkies, stamps, itty bitty, bumperstickers, barriers, small gifs, large gifs) each sit above a run of inline images sorted by size and type. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-figure-shelf-by-size` - the page root and token holder
- `__title`, `__intro`, `__tag` - heading, blurb and the live tag line
- `__cols` - the two-column flow of sections
- `__head` and `__run` - a heading and its list of pictures
- `__item`, `__pick`, `__art` - one picture: list item, button, SVG

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page background |
| `--ik-ink` | body text |
| `--ik-link` | link and hover outline colour |
| `--ik-head-ink` | heading colour |
| `--ik-rule` | rules and tag-line border |
| `--ik-tile-edge` | hairline around each picture |
| `--ik-focus` | keyboard focus and selected outline |
| `--ik-scale` | overall picture scale |
| `--ik-font` | page font |

Slots: page title and intro, heading text, `data-ik-kind` (`sprite`, `banner`, `hazard`, `stamp`, `scene`), `-w`, `-h`, `-px`, `-count` per run, `data-ik-words` (pipe-separated text for banner runs), `data-ik-seed` on the root.

## Behaviour
The script reads each run's `data-ik-*` size and count and draws seeded pixel pictures as inline SVG, so the same seed gives the same shelf. Banner runs letter each picture with the next word from `data-ik-words` in a built-in 5-pixel-high font (letters, digits and `! ? . - + *`). Clicking a picture marks it and writes its size into the tag line. Nothing is stored; there is no animation.

## Accessibility
Every picture is a real button with a spoken name and size, the tag line is a polite live region, focus is a thick outline, and nothing moves.

## Remix ideas
- A cream-and-brown museum drawer with cardboard dividers between sizes.
- A neon night version with glowing tile edges and a dark paper.
- Swap the generated art for your real stamp collection and keep the size sorting.
