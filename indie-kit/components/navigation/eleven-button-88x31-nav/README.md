# Eleven 88x31 button nav
Eleven classic 88 by 31 pixel nav buttons, each with its own colours, glyph and dithering, scaled up beside a sample page.

## What it is
The old web's favourite nav: a stack of tiny button banners, one per page (home, about, art, gifs, games, links, html, guestbook, articles, buttons, downloads). Each is drawn in CSS with its own gradient, scanlines, bevel and glyph. They are drawn at 88 by 31 and scaled up (`--ik-scale`) so the detail is visible.

## Seen on
- [anlucas.neocities.org](https://anlucas.neocities.org/): eleven linked 88 by 31 icon buttons for the main pages. Ours is an original rebuild of the idea, with our own code and art; no image files are used.

## Anatomy
- `.ik-eleven-button-88x31-nav` - root
- `__head`, `__title`, `__tag` - banner
- `__rack`, `__list` - the nav landmark and its list
- `__btn` plus a modifier per page (`--home`, `--about`, ...), each with `__glyph` and `__word`
- `__page`, `__small` - sample content

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | button size (1 = real 88x31, 2 = default) |
| `--ik-page`, `--ik-ink`, `--ik-frame` | page and outline colours |
| `--ik-glow` | current and focus outline |
| `--ik-font`, `--ik-head-font` | fonts |

Per button, `--ik-c1`, `--ik-c2` (gradient) and `--ik-txt` (text) are set by its modifier class. Slots: words and glyphs.

## Behaviour
No script, nothing stored. The current page's button pulses its outline slowly (about every two seconds). On narrow screens the scale drops and the buttons wrap into a grid.

## Accessibility
Real links in a list inside a `nav`. The glyph is decoration; the word is the accessible name. `aria-current="page"` marks the current page. The pulse and hover lift are removed under reduced motion. Text colours were chosen for 4.5:1 or better on each button's gradient.

## Remix ideas
- Swap glyphs for tiny animated sprites using box-shadow pixel art.
- A horizontal footer version at scale 1 with a hit counter button at the end.
- A "button wall" where visitors' own 88x31 buttons sit under the nav.
