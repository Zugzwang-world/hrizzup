# Illustrator zine portfolio home
Tidy illustrator home: greeting, featured art, a rotating featured zine with store link, site info notes, a dated update log, a drawn sketchbook strip and zine-pal buttons.

## What it is
A calm, informational home page for an artist who makes comics and zines: say hello, show one piece, push the newest zine, set expectations, and list what changed. Wren Halloway is invented.

## Seen on
- [jadeeverstone.com](https://jadeeverstone.com): borrowed the order and mood of a tidy illustrator portfolio home (greeting, featured art, rotating featured page, site info, updates). Ours is an original rebuild.

## Anatomy
1. `__masthead` with `__logo` and `__nav` - site name and links (navigation)
2. `__greeting` - avatar and hello (about-me-card)
3. `__art` - featured piece and caption (collection-shelf)
4. `__feature` - rotating featured page: `__slide`, `__zine` cover, `__controls` (collection-shelf)
5. `__info` - JavaScript, rating and desktop notes (notice-warning-boxes)
6. `__updates` - dated log (changelog-update-log)
7. `__sketches` with `__strip` - four drawn sketchbook tiles with captions (collection-shelf)
8. `__pals` with `__buttons` - five CSS-drawn 88x31 link buttons to invented friend sites (link buttons)
9. `__footer` - credit line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card backgrounds |
| `--ik-text`, `--ik-border` | ink colour and borders |
| `--ik-accent`, `--ik-accent-2`, `--ik-highlight` | links, dates, heading tape |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-speed` | slide-in speed |

Slots: masthead and nav, greeting, featured art, featured page entries (the `features` list in script.js), site info, site updates, sketchbook strip, zine pals, footer.

## Behaviour
The arrow buttons cycle three featured pages, updating title, blurb, cover and link, and a polite counter. Nothing is stored. Reduced motion removes the slide-in.

## Accessibility
Buttons are real and labelled; the count is in an `aria-live` region; the featured art has a text label; focus rings are thick and red-brown.

## Remix ideas
- Night-mode sketchbook with navy paper and chalky white ink.
- Pastel risograph look with pink and teal duotone covers.
- Webcomic hub where the featured page rotates through the latest chapters.
