# Falling shapes (petals, hearts, stars, leaves)
A canvas layer that rains tumbling petals, hearts, stars or leaves, chosen by data attribute or by buttons.

## What it is
A configurable cousin of falling snow. Instead of dots it draws one of four hand-built shapes, each in its own palette, and gives every piece a sway, a spin and a flip (it narrows as it turns, like paper tumbling). The demo is a spring garden where cherry petals land on the page.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [itinerae.shop](https://itinerae.shop/) - Falling butterflies effect snippet.

## Anatomy
- `.ik-falling-shapes` - root; an absolutely positioned layer (inside a positioned parent), settings in `data-ik-*`
- `__canvas` - where the shapes are drawn
- `__panel` - optional controls: `__pick` buttons (one per shape, `data-ik-pick`), `__count` slider (`__field`), `__stop` pause button

## Customise
| Token / attribute | Controls |
|---|---|
| `--ik-panel-bg`, `--ik-panel-ink`, `--ik-accent` | the control panel |
| `--ik-font` | panel font |
| `data-ik-shape` | `petal`, `heart`, `star` or `leaf` |
| `data-ik-count` | pieces per 900x600 pixels |

To add a shape, add a drawing function and a four-colour palette to `SHAPES` and `COLORS` in `script.js`, then a `__pick` button with the new name.

## Behaviour
One animation loop moves every piece by elapsed time. It stops when the tab is hidden, the layer is off-screen or the visitor presses pause. Resizing rebuilds the canvas at up to 2x density and re-balances the count to the area. With reduced motion the shapes are drawn once and stay still. Nothing is stored.

## Accessibility
The canvas is `aria-hidden` and click-through. Shape buttons expose `aria-pressed`; the amount slider is labelled; focus rings are visible. Pieces are small and partly transparent so text beneath stays readable.

## Remix ideas
- Tiny pixel-art hearts that fall in a stepped, frame-by-frame way for a handheld-game page.
- Fireflies that drift upward and glow for a summer-night shrine.
- Torn paper confetti in a zine palette for a party announcement.
