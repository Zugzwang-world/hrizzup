# Illustrator portfolio with commission board
A warm, hand-drawn illustrator home page with a commission status light, projects and a gallery.

## What it is
A whole-page starter template for an illustrator: banner with name and nav, a short bio with a self-portrait, an open/closed commission line with a five-slot meter, recent project blurbs, a row of wide banners, a wall of tall illustrations, a price menu, the commission steps and an art credit footer.

## Seen on
[koy.fish](https://koy.fish): borrowed the portfolio structure of bio, commission status, project entries and gallery sections; all text and art here are our own.

## Anatomy
1. `__banner` (`__mark`, `__name`, `__tag`, `__nav`): header and navigation; the nav jumps to the sections.
2. `__about` (`__portrait`, `__facts`): short bio (`about-me-card`).
3. `__status` (`__light`, `__slots`, `__slot`): commission status line (`commission-status`).
4. `__projects`: project entries (`credits-list`).
5. `__gallery` (`__grid`): wide stylised banners (`art-gallery-wall`).
6. `__illustrations` (`__wall`): tall rendered illustrations (`art-gallery-wall`).
7. `__prices`: commission menu (`commission-status`).
8. `__process`: the commission steps (`commission-status`).
9. `__credits`: art credit line (`credits-list`).

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | page card background |
| `--ik-ink` | text |
| `--ik-accent` | current link, frame shadows |
| `--ik-accent-2` | headings |
| `--ik-open` | status light and border |
| `--ik-border` | borders |
| `--ik-heading-font` | headings |
| `--ik-body-font` | body text |

Slots: name, tagline, nav links, portrait, bio, status text and slots, projects, banner and illustration pictures with captions, prices, steps, credits.

## Behaviour
No script. The nav links jump to the banners, illustrations and commission sections. The status light pulses gently in CSS; to show closed, change the text and set `--ik-open` to a red. A filled `__slot` is taken; `__slot--free` is open.

## Accessibility
Links, list, table and steps read in order; the current page has `aria-current`; drawings are decorative and captioned; reduced motion stops the pulse.

## Remix ideas
- A risograph look: two inks, grainy dots, slab headings.
- A dark studio-at-night version with a neon OPEN sign.
- A sketchbook page with taped-on gallery frames and pencil-grey type.
