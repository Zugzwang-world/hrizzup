# Creature bestiary feed home
Dense zine-style creature site: thirteen image-button nav tiles, thumbnail article cards, an A-to-M jump bar, a bestiary grid and a long numbered index.

## What it is
A starter for a collector's site about animals, movies or any pile of weird things. The invented Lumpen Menagerie has a swamp-green page, bone-paper cards, thirteen made-up creatures and a numbered index of chapters. Every creature picture is drawn by a small generator in the script from five numbers.

## Seen on
[bogleech.com](https://bogleech.com) - borrows the image-button nav header, the feed of thumbnail-title-blurb cards, the jump bar to categories, the bestiary thumbnail grid and the long chapter lists. Ours is an original rebuild with invented creatures and art.

## Anatomy
1. `__header` - kicker, title and tagline
2. `__nav` - thirteen image buttons (pattern `navbar-button-row`)
3. `__feed` - six article cards (pattern `index-cards`)
4. `__alpha` - letters A to M that jump to beasts (pattern `alphabet-index-bar`)
5. `__bestiary` - grid of thumbnails with name and tagline (pattern `bestiary-entry`)
6. `__directory` - three numbered chapter lists (pattern `link-directory-categorized`)
7. `__footer` - credit line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink` | dark page and its text |
| `--ik-surface`, `--ik-text` | card paper and its text |
| `--ik-accent`, `--ik-accent-2` | orange and acid-green accents |
| `--ik-border` | card borders |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-mono` | fonts |

Slots: card text, beast names and taglines. Each picture is an empty `<span data-art="body,eyes,legs,hue,extra">`: body 0-4, eyes 1-5, legs 0-8, hue 0-360, extra 0-5 (none, antennae, horns, crest, tail, spots).

## Behaviour
The script draws each creature as inline SVG and makes the jump bar scroll to the chosen beast, highlighting it with `:target` and moving focus to it. Nothing is stored. Under reduced motion, scrolling is instant and hover tilts are off.

## Accessibility
Lists, headings and links throughout; art is `aria-hidden` and every picture sits beside its text name; contrast is above 4.5:1.

## Remix ideas
- A mushroom field guide in cream and forest green.
- A retro game-cartridge archive with the same thumbnails as box art.
- A cat-adoption shelter feed with the bestiary grid as "meet the residents".
