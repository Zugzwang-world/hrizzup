# Shrine subsite nav
A hub page listing nine fan shrines as a nav section, each with its own colours.

## What it is
When a site grows many little shrines, one hub keeps them together. Here the shrines are a nav list beside a showcase panel. Choosing one swaps the glyph, name and blurb and recolours the whole page from a single hue, as if each shrine were its own tiny subsite.

## Seen on
- [seafare.neocities.org](https://seafare.neocities.org/): nine game and fandom shrines listed as a section of the navigation, each its own subsite. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-shrine-subsite-nav` - root, tokens and `data-ik-hue`
- `__head`, `__title`, `__top`, `__toplink` - header and main links
- `__side`, `__list`, `__pick`, `__glyph` - the nine shrine buttons
- `__panel`, `__glyph-big`, `__name`, `__blurb`, `__enter`, `__sub` - showcase panel
- `__rooms-label`, `__rooms`, `__room`, `__tended` - the chosen shrine's inner pages as small dashed tabs, and its last-tended line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-hue` | the one number all other colours come from |
| `--ik-bg`, `--ik-surface`, `--ik-text`, `--ik-accent`, `--ik-border`, `--ik-glow` | derived colours; override to hard-code |
| `--ik-fade` | recolour time |

Slots: each button's `data-ik-name`, `data-ik-glyph`, `data-ik-hue`, `data-ik-blurb`, `data-ik-rooms` (room names split by `|`) and `data-ik-tended`, plus its visible label.

## Behaviour
Clicking a shrine updates the panel text, rebuilds the room tabs from `data-ik-rooms`, swaps the last-tended line, sets `--ik-hue` on the root and remembers the choice in `localStorage` (`ik:shrine-subsite-nav`). The glyph glows slowly; reduced motion stops that and the fades.

## Accessibility
The list is made of buttons with `aria-current`; the panel announces changes politely. Focus rings are visible. Two columns below 640px, one below 380px.

## Remix ideas
- Give each shrine its own font stack as well as a hue.
- Turn the list into a row of tabs along a candle-lit shelf.
- Add a tiny visitor counter per shrine.
