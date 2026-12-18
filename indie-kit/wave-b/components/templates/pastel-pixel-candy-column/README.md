# Pastel pixel candy column (home page)
A sweet pastel home page in one centred column of pixel-notched boxes: title, hello, why, mini blog, plans, doodle pad, adoptable and blank buttons.

## What it is
A complete starter home page for a small pixel-art site. Everything sits in one centred column on a pink gingham backdrop: a chunky outlined title between two bobbing pixel cupcakes, a row of candy-coloured nav buttons, a hello box with a pixel self-portrait, a "why this site" note, a scrolling mini blog, a shelf of pages still "in the oven", a working 8x8 doodle pad, an adoptable pixel pet with copyable code, free blank 88x31 buttons and a footer of small badges. All sprites are drawn by the script from tiny letter maps, so they recolour with the tokens.

## Seen on
- [peachnuts.neocities.org](https://peachnuts.neocities.org): borrowed the structure and mood (a sugary title, a warm hello, a note on missing hand-drawn pixel sites, then a mini blog of plans, pixel practice, adoptables and blank buttons). All names, words and art here are new.

## Anatomy
Root: `.ik-pastel-pixel-candy-column` (the page shell). Sections in order, with the kit pattern each one corresponds to:

1. `__header` (title `__title`, `__tagline`, two `__sprite` cupcakes, `__nav`): site-title-heading, with navbar-button-row style links.
2. `__hello` (`__avatar` sprite and intro): about-me-card.
3. `__why` (with `__credit`): site-purpose-note, plus the made-by-hand note of site-badges-made-with.
4. `__blog` (scroll box `__posts`, each `__post` with `__date` and an optional `__new` badge): updates-scroll-box.
5. `__soon` (`__shelf` items with `__tile` icons): planned pages from the mini blog (dress-up-doll and friends), as an icon-button-nav shelf.
6. `__duo` holding `__doodle` (`__swatches`, `__pad` of `__cell` buttons) and `__adopt` (`__pet` sprite, `__code`): drawing-pad and adoptables-grid.
7. `__blanks` (`__buttons` of `__blank--gingham`, `--stripe`, `--dots`, `--heart`): buttons-88x31-set.
8. `__footer` (`__badge`): site-badges-made-with.

Shared parts: `__box` (pixel-notched paper box), `__h` (ribbon heading), `__btn`, `__row`, `__status`, `__px--*` (sprite pixel colours).

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | gingham backdrop base colour |
| `--ik-bg-2` | gingham stripe colour |
| `--ik-paper` | box and paper background |
| `--ik-ink` | text, outlines and pixel borders |
| `--ik-accent` | headings, title and links |
| `--ik-candy` | pink fills and box drop shadows |
| `--ik-mint` | mint fills (avatar frame, pet, code box) |
| `--ik-butter` | butter-yellow fills (nav, buttons, badges) |
| `--ik-font` | body font stack |
| `--ik-font-head` | heading font stack |
| `--ik-pixel` | size of one border pixel step |
| `--ik-speed` | sprite bob speed |

Content slots: site title, tagline and nav links; hello text and avatar; the "why" note and credit line; mini blog posts (date plus text, add `__new` to the newest); the "in the oven" shelf; doodle pad colours and grid size (`data-ik-pad-size`, 4 to 16); the pet blurb and its code; the blank buttons; footer badges. Sprites are letter maps in `script.js` (`a` ink, `b` candy, `c` butter, `m` mint, `w` paper, `r` accent): edit or add one and point `data-ik-sprite` at it.

## Behaviour
- Draws each `data-ik-sprite` element as a crisp inline SVG from its letter map.
- Doodle pad: pick a colour (or the rubber), click or drag across squares; arrow keys move between squares and Enter or Space paints. The drawing is saved in `localStorage` under `ik:pastel-pixel-candy-column:pad`; "clear pad" wipes it.
- Adopt: "copy code" puts the snippet on the clipboard, or selects it if the clipboard is unavailable, and says which happened.
- The cupcakes and pet bob in two hard steps; reduced motion stops them and the hover nudges.

## Accessibility
Real links, buttons and radio inputs, each with a visible dashed focus ring. The doodle grid is one tab stop with arrow-key movement, and every square's label says its row, column and colour. The mini blog scroll box is focusable so it scrolls from the keyboard. Sprites carry `role="img"` labels; status messages use a polite live region. Text colours meet 4.5:1 on their backgrounds.

## Remix ideas
- "Make it a midnight bakery: navy gingham, cream boxes, gold accents and a pixel moon instead of cupcakes."
- "Turn the mini blog into a recipe card log with a little oven-timer badge on each post."
- "Swap the doodle pad for a 12x12 sticker maker that offers the drawing as a downloadable blank button."
