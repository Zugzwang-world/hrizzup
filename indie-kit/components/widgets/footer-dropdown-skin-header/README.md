# Footer dropdown skin with header art
A footer dropdown that swaps the whole page's colour scheme and the header's drawn scene together.

## What it is
A theme switcher where a "skin" is more than colours: each choice also changes the picture in the page header. The demo is a tea-and-trains blog with three skins: a morning meadow, a midnight harbor and a mountain dusk, each with its own hand-drawn SVG scene.

## Seen on
- [bluemoonfalls.com](https://bluemoonfalls.com/): a footer dropdown changes both the colour scheme and the header graphics of the whole site. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-footer-dropdown-skin-header` - root and page shell; `data-ik-skin` holds the current skin
- `__header` with one `__art` SVG per skin (`data-ik-art`) and `__titlebox`, `__title`, `__sub`
- `__nav` - five links, one current
- `__main`, `__post`, `__box` - content
- `__footer`, `__pick`, `__select` - the dropdown

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-border` | text, highlights, outlines |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-title-color` | title colour over the art |
| `--ik-fade-time` | cross-fade length |

To add a skin: add an `<option>`, an `__art` SVG with a matching `data-ik-art`, and a `[data-ik-skin="name"]` block of tokens plus one visibility selector.

## Behaviour
Choosing an option sets `data-ik-skin` on the root; CSS swaps the tokens and fades the matching header scene in. The choice is stored in `localStorage` under `ik:footer-dropdown-skin-header`. Under reduced motion the fade is instant.

## Accessibility
The select is native, labelled and keyboard operable. Header art is decorative (`aria-hidden`). All three skins keep text contrast above 4.5:1; the title sits on a dark text shadow.

## Remix ideas
- Four seasonal skins with falling leaves or snow in the header.
- A set of band-album skins for a fan page.
- Move the select to the header and let it also swap the favicon-style badge.
