# Cottagecore column with lily dividers and plant pets
A soft, centred home page for a plant-loving webmaster, with a pet-plant section you can water.

## What it is
One narrow column on a gingham backdrop. A tree icon takes you home, the nav admits it is still under construction, kaomoji decorate the headings, and three lily-of-the-valley dividers cut the page into an about card, a row of plant pets that grow when watered, and a shelf of 99x56 stamps.

## Seen on
[starry-knight.neocities.org](https://starry-knight.neocities.org) - borrows its structure and mood (centred column, flower dividers, tree home icon, WIP nav, kaomoji, about section, plants as pets with stamps). An original rebuild with different words and art.

## Anatomy
- `__header` - tree `__home`, `__title`, `__tagline`, `__nav` with a `__wip` note; `icon-button-nav`
- `__divider` - lily-of-the-valley sprig (inline SVG symbol, used three times); `divider-lace-ribbon`
- `__about` - heading and `__card` with portrait, facts and bio; `about-me-card`, headings use `decorated-unicode-headings`
- `__pets` - `__petlist` of `__pet` cards with a `__water` button and mood; `plant-pets-collection`
- `__stamps` - `__stampgrid` of 99x56 `__stamp` items; `stamps-99x56-set`
- `__footer` - sign-off line

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and card backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | leaf green and marigold |
| `--ik-border` | dashed outlines |
| `--ik-heading-font`, `--ik-font` | fonts |
| `--ik-sway` | plant sway cycle (2s to 8s) |

Slots: name and facts, the pets (name, species, starting `data-stage` 0 to 3), the stamps, the kaomoji.

## Behaviour
Each pet has four growth stages. Pressing water moves it one stage on, changes its mood, and the choice is remembered in `localStorage` (`ik:lily-divider-plant-pets-column`). The reset button puts them back. Reduced motion removes the sway and the little hop.

## Accessibility
Real buttons and links, labelled stamps, decorative dividers hidden from readers, moods announced as plain text. Text is dark green on cream.

## Remix ideas
- Midnight garden: deep indigo page, glow-in-the-dark stamps, moth pets.
- Vegetable patch: swap the plants for tomatoes and a harvest counter.
- Pixel greenhouse: same layout in chunky pixel art and a bitmap font.
