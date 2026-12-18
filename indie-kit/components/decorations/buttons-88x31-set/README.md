# 88x31 link buttons (set)
Nine classic 88 by 31 link buttons drawn entirely in CSS, with bevels, tiny icons and a few animated ones.

## What it is
The small badges people swapped to link their sites to each other. Each is an `<a>` at exactly 88:31, sized by one token, with a two-line label and an icon made from gradients, `clip-path` and a few glyphs. Pressing one inverts its bevel and shows a pretend link snippet.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - A single 88x31 site button in the main column for linking back.
- [bisha.neocities.org](https://bisha.neocities.org/) - A single labelled site button holding an animated gif for link-back.
- [bluemoonfalls.com](https://bluemoonfalls.com/) - Site button image offered for linking back.
- [bungles.net](https://bungles.net/) - Three 88x31 buttons.
- [camo93.neocities.org](https://camo93.neocities.org/) - Footer row of small image buttons (Neocities, editor, solidarity banner, gallery button).
- [dreamy.neocities.org](https://dreamy.neocities.org/) - Three animated banners linking to separate projects.

## Anatomy
- `.ik-buttons-88x31-set` - root, one per button; variants `--hand`, `--any`, `--tea`, `--valid`, `--ring`, `--cats`, `--sound`, `--pals`, `--link`
- `__icon` - the picture on the left
- `__top` - the small line; `__main` - the big line
- `.is-picked` - the chosen button, shown pressed
- `__code` - optional textarea that receives the snippet

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size multiplier (1 = true 88x31) |
| `--ik-face`, `--ik-face2` | face gradient |
| `--ik-ink`, `--ik-light`, `--ik-dark` | text and bevel |
| `--ik-font` | lettering |

Slots: the two lines, `data-ik-name`, and the variant class. Make a new button by setting the five colour tokens and drawing an icon in `__icon::before`.

## Behaviour
Clicking a button prevents navigation (demo links are `#`), marks it `is-picked` and writes a sample `<a><img></a>` snippet into every `__code` box. Nothing is stored. Reduced motion stops the animated buttons.

## Accessibility
Real links, text is high contrast on every face, focus shows a yellow ring with a dark halo, icons are `aria-hidden`.

## Remix ideas
- A strict 1-bit black-and-white set for a minimalist digital garden.
- Glossy 2000s aqua buttons with reflections.
- Pixel-art buttons built only from box-shadow squares.
