# Clicker idle
A tap-the-giant-mushroom clicker with a supply crate of upgrades that earn spores while you are away.

## What it is
Tap the glowing moon mushroom to collect spores, then spend them on tools that raise each tap or collect spores by themselves every second. Prices climb with each purchase. Progress is saved, and a little is earned while the page is closed.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ichomancer.com](https://ichomancer.com/) - 'Secret Shop' with five upgrade cards (auto-collect, spawn rate, multiplier, lure, prestige) and purchase buttons.

## Anatomy
- `.ik-clicker-idle` - root
- `__field` with `__title`, `__count` (`__spores`), `__rate` (`__per-sec`, `__per-click`), `__shroom` button (`__cap`, `__stem`), `__floaters`, `__tip`
- `__shop` with `__shop-title`, `__list` of `__buy` buttons (built from `UPGRADES`), `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-glass`, `--ik-glass-edge` | panel and border |
| `--ik-text`, `--ik-muted` | text colours |
| `--ik-cap`, `--ik-cap-dark` | mushroom cap |
| `--ik-stem` | mushroom stem |
| `--ik-glow` | accent glow and floating numbers |
| `--ik-button`, `--ik-button-text` | shop buttons |
| `--ik-pop` | floating number duration |

Slots: titles and the `UPGRADES` list in `script.js` (name, description, base price, price growth, per-tap and per-second gains).

## Behaviour
Each tap adds the current per-tap value. An interval adds a tenth of the per-second rate ten times a second and stops while the tab is hidden. State is saved to `localStorage` as `ik:clicker-idle` every few seconds and on purchase; returning visitors get half the missed income, capped at one hour. Under reduced motion, floating numbers and the squish are skipped.

## Accessibility
The mushroom is a real button with a label; shop buttons are disabled until affordable and show price and effect as text; numbers are plain text. Tips are in a polite live region.

## Remix ideas
- A cozy bakery where you tap a loaf and hire grandmas.
- A cyber mining rig with green terminal numbers.
- A haunted garden collecting ghost wisps.
