# Falling snow
A transparent canvas layer of drifting snowflakes with an on/off button and flake and wind sliders.

## What it is
A seasonal overlay: soft round flakes of varied size fall, sway and drift across whatever sits behind the layer. It scales its flake count to the area it covers, so a phone and a monitor look equally snowy. The demo stages it over a small night cabin scene.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cco0orn.neocities.org](https://cco0orn.neocities.org/) - Floating flakes effect layer, credited.
- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - CSS snowflake effect.

## Anatomy
- `.ik-falling-snow` - root; an absolutely positioned layer (put it inside a positioned parent), settings in `data-ik-*`
- `__canvas` - where the flakes are drawn
- `__panel` - optional controls: `__toggle` button, `__density` and `__wind` sliders (`__field` wraps each)

## Customise
| Token / attribute | Controls |
|---|---|
| `--ik-flake` | flake colour |
| `--ik-panel-bg`, `--ik-panel-ink`, `--ik-accent` | the control panel |
| `--ik-font` | panel font |
| `data-ik-density` | flakes per 900x600 pixels |
| `data-ik-wind` | sideways push, -1 (left) to 1 (right) |

Delete the panel to run snow without controls.

## Behaviour
One `requestAnimationFrame` loop moves every flake by time since the last frame. The loop stops when the tab is hidden, when the layer scrolls off screen, or when the button turns snow off. Resizing rebuilds the canvas at up to 2x pixel density. With reduced motion the flakes are drawn once and never move. Nothing is stored.

## Accessibility
The canvas is `aria-hidden` with `pointer-events: none`, so it never blocks the page. The panel uses a real button (`aria-pressed`) and labelled range inputs with a visible focus ring. Text under the snow stays readable because the flakes are small and translucent.

## Remix ideas
- Ash and embers drifting upward for a gothic fireplace page.
- Big, slow, pastel pom-pom flakes for a kawaii winter shop.
- Sparse pixel-square flakes in a stepped fall for a retro game site.
