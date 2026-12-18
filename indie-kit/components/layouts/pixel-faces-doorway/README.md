# Pixel faces doorway
An image-only doorway page.
## What it is
A page shell with no menu: four SVG pixel heads wrapped in a single link to the real home page.
## Seen on
[mental-labour.neocities.org](https://mental-labour.neocities.org/): the only link is a pixel-heads image. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-pixel-faces-doorway__link` the single link
- `__row`, `__face` the four heads; `__hint` caption; `__foot` footer
## Customise
| Token | Meaning |
|---|---|
| `--ik-bg` | page colour |
| `--ik-ink` | outlines and text |
| `--ik-accent` | hover colour |
| `--ik-face-size` | head size |
| `--ik-gap` | spacing |

Slots: aria-label, hint, footer, href.
## Behaviour
No script. Heads bob in steps; hover or focus recolours outlines. Reduced motion stops bobbing.
## Accessibility
One link, labelled for screen readers; the SVGs are hidden from them.
## Remix ideas
- A row of pixel cats.
- One huge eye as the link.
- Stained-glass windows.
