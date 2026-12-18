# World map menu
A pixel-art overworld map whose labelled locations are the site sections; a little hero walks to the one you pick, with a dialog box describing it.

## What it is
Your site as an island: a village for home, a tower for writing, ruins for games, a cove for art, an inn for the guestbook. Point at a place to read its blurb in the dialog; click it and the hero walks there.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-world-map-menu` - root, tokens, holds the hero's position (`--ik-x`, `--ik-y`)
- `__map` - the nav and terrain, with `__peaks`, `__lake`, `__woods`, `__road`
- `__spot` (`--village`, `--tower`, `--ruins`, `--cove`, `--inn`) - each link, with `__icon` and `__name`
- `__hero` - the walking sprite
- `__dialog` - `__title`, `__text`, `__hint`
- `.ik-world-map-menu__status`: a pixel status strip above the map (hearts, island name, button count); decoration only, it is plain text.

## Customise
| Token | Controls |
|---|---|
| `--ik-grass-a`, `--ik-grass-b` | checkered grass |
| `--ik-water`, `--ik-rock` | lake and mountains |
| `--ik-road` | dotted path |
| `--ik-box`, `--ik-box-line`, `--ik-ink` | dialog and label boxes |
| `--ik-hero-time` | walk speed |
| `--ik-font` | font |

Slots: link text, each link's `data-ik-text` blurb, the icon SVGs, and each place's `left` and `top` in the CSS (percent of the map).

## Behaviour
Hover or focus shows a place's blurb; leaving returns to the current one. Clicking moves the hero by setting `--ik-x` and `--ik-y` (stepped, like old sprites), marks the place `aria-current` and remembers it in `localStorage` under `ik:world-map-menu`. Reduced motion makes the hero jump at once.

## Accessibility
Real links in a labelled `nav`. The current place has `aria-current` and a red label with an arrow. The dialog is a polite live region. Focus draws a dashed white outline. The hero and terrain are `aria-hidden`.

## Remix ideas
- A parchment treasure map with ink-drawn islands and a dotted red route.
- A subway map where stations are sections and the hero is a little train.
- A snowy mountain-pass map in a monochrome green handheld palette.
