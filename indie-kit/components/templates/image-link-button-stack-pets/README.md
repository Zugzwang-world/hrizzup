# Image-link button stack with pets
A headingless home page of image links: banner, a wall of 88x31 buttons, webring bar, big link images, a pet row and an arrow footer.

## What it is
A home page that is nearly all pictures you can click, the way many early personal sites were: no headings, just a banner, a long run of little buttons and some bigger badges stacked down one column. "moth lantern" is an invented night-themed site.

## Seen on
- [caitsith.neocities.org](https://caitsith.neocities.org): borrowed the single stacked column of image links (banner, button run, webring bars, big link images, pet row, arrow footer). Ours is an original rebuild with invented names and CSS art.

## Anatomy
1. `__banner` - drawn SVG header banner linking home (pattern: header banner)
2. `__buttons` - twenty CSS 88x31 buttons, `__btn--a` to `--f` styles (button-wall-88x31)
3. `__webring` - bar with prev, home and next plus a text prev, rand, next row (webring-nav-bar)
4. `__bigs` - three large link images for a clique, a doodle board and a second ring (cliques-fanlistings)
5. `__pets` - four small pet cards, each linking to its pet page (virtual-pet)
6. `__footer` - footer band with arrows either side (webring-nav-bar)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | column and panel backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-accent-2`, `--ik-soft` | text, links, ring name, small notes |
| `--ik-border` | borders |
| `--ik-font`, `--ik-heading-font`, `--ik-btn-font` | fonts |

Slots: banner, buttons, webring, big link images, pets, footer.

## Behaviour
No script. Buttons lift slightly on hover; reduced motion removes the lift.

## Accessibility
All links carry visible text or an `aria-label`; the banner SVG is hidden from screen readers and the link is labelled. Dashed focus rings. Button text is dark on light fills.

## Remix ideas
- Pastel candy version with a cream column and pink buttons.
- Green-phosphor terminal skin where buttons become bracketed text tags.
- Autumn version with leaf-coloured buttons and hedgehog pets.
