# Lantern jar secret shop
Catch drifting fireflies into a jar, then spend the glow in a five-card secret shop.

## What it is
An idle-clicker with a small story. Fireflies wake up in a night meadow and wander; tap one (or swing the net) to put its glow in the jar. The Secret Shop sells five upgrades: moth helpers that catch automatically, a clover patch for faster spawns, glow polish that multiplies each catch, a sweet lantern that pulls fireflies in and brings golden ones, and "Rekindle", a prestige that resets everything for a permanent ember bonus.

## Seen on
[ichomancer.com](https://ichomancer.com/) has a "Secret Shop" of five upgrade cards (auto-collect, spawn rate, multiplier, lure, prestige) with purchase buttons. This is an original rebuild of the idea, with our own theme, rules and art.

## Anatomy
- `.ik-lantern-jar-secret-shop` - root and tokens; `data-ik-max` caps fireflies on screen
- `__field`, `__hud`, `__stat` - the meadow panel and its counters
- `__meadow`, `__moon`, `__hills`, `__lantern`, `__jar` - the scene; `__fly` (`--gold`) and `__pop` are made by the script
- `__bar`, `__net`, `__log` - net button and the live message
- `__shop`, `__sign`, `__cards`, `__card` (`--prestige`), `__meta`, `__buy`, `__reset` - the shop

## Customise
| Token | Controls |
|---|---|
| `--ik-night-top`, `--ik-night-low` | the sky gradient |
| `--ik-glow`, `--ik-glow-gold` | firefly, jar and lantern glow |
| `--ik-wood`, `--ik-wood-light` | the frames |
| `--ik-paper`, `--ik-ink` | shop card paper and text |
| `--ik-accent` | buy buttons |
| `--ik-font`, `--ik-mono` | fonts |

Slots: card names and blurbs; `BASE` costs, the growth factor and the formulas live at the top of script.js.

## Behaviour
A requestAnimationFrame loop moves fireflies, spawns them on a timer shaped by the clover level, lets moths catch some each second and pulls fireflies toward the lantern when it is upgraded. Prices grow by 1.6 each level; Rekindle costs 400 doubled per ember. Progress is saved under `ik:lantern-jar-secret-shop`. The loop stops when the tab is hidden. With reduced motion fireflies stay where they appear.

## Accessibility
Fireflies are pointer targets only; keyboard and screen-reader players use the "Swing the net" button, which catches one at a time. The log is a polite live region. Disabled buy buttons are real `disabled` buttons.

## Remix ideas
- A rainy-window version: collect raindrops, upgrade with umbrellas and gutters.
- A bakery: sourdough starter that spawns loaves, with a "new oven" prestige.
- A deep-sea lantern fish game with sonar as the lure.
