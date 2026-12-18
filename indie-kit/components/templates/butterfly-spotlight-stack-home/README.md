# Butterfly spotlight stacked home
Cheerful single-column home: meadow banner, LED visitor counter, clap button, status and mood, a changing butterfly spotlight box, updates and a to-do list.

## What it is
A casual, chatty home page in one stack. The invented Dandelion Postbox belongs to Bea, who repots ferns and likes butterflies. Everything works: the counter ticks per visit, claps add up, status and mood change, the butterfly rotates through four species and the to-do list takes new items.

## Seen on
[cloverstar.neocities.org](https://cloverstar.neocities.org) - borrows the single stack from banner to to-do list, with a visitor counter, a clap widget, a dated update list, a status and mood line and a featured butterfly box. Ours is an original rebuild with invented text, species and art.

## Anatomy
1. `__banner` - meadow banner, title, subtitle
2. `__intro` - greeting and the LED counter (pattern `hit-counter-led`)
3. `__claps` - clap button, total and a floating "+1" (pattern `clap-highfive-counter`)
4. `__status` - status line, input and mood buttons (pattern `status-mood-widget`)
5. `__spotlight` - butterfly drawing and facts box with a next button (pattern `new:featured-creature-box`)
6. `__updates` - newest-first dated list (pattern `changelog-update-log`)
7. `__todo` - to-do list with add and clear (pattern `todo-list`)
8. `__footer` - credits and links

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-text` | page, box and text colours |
| `--ik-accent`, `--ik-accent-2` | clover green and butter yellow |
| `--ik-border` | box borders |
| `--ik-sky` | banner sky |
| `--ik-led`, `--ik-led-bg` | counter digits and background |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: the `BUTTERFLIES` list in script.js (name, span, home, note and three colours), the mood phrases, and every text.

## Behaviour
The script stores visit count, claps, status and mood in `localStorage` under keys that start `ik:butterfly-spotlight-stack-home`; a real site would ask a server for the counter and claps. The to-do list is not stored. Reduced motion stops the flapping wings and the "+1" pop.

## Accessibility
Labelled inputs, real buttons, `aria-pressed` mood group, checkbox list; the LED number is also given in an `aria-label`; contrast is above 4.5:1.

## Remix ideas
- A moth-and-lamp night version with a dark blue sky and glowing counter.
- A bird-of-the-week page with feather colours in the same data list.
- A bakery blog: loaf of the week in the spotlight and orders in the to-do list.
