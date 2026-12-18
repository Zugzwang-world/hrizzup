# Pet rock
A rock in a straw-lined box with a face and a mood that changes as you pet, talk to, polish or poke it.

## What it is
The joke pet: it never moves, but it has opinions. Five buttons (or clicking the rock itself) change its mood, its face and a deadpan caption, and build a "bond" score.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pet-rock` - root, `data-ik-name` names the rock
- `__head` with `__title`, `__sub`
- `__box` - cardboard box holding `__bubble`, `__rock` (a button with `data-mood`) and `__straw`
- `__rock` parts: `__eye`, `__brow`, `__mouth`, `__shine`
- `__row` of `__btn` actions; `__card` shows `__mood` and `__bond`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-paper`, `--ik-ink` | card colour and ink |
| `--ik-box`, `--ik-box-dark` | cardboard |
| `--ik-rock`, `--ik-rock-dark` | stone colours |
| `--ik-accent` | title and button colour |
| `--ik-wobble` | wobble and hop time |

Slots: title, subtitle, rock name (`data-ik-name`), caption lines in `script.js`.

## Behaviour
Each action edits bond (0 to 100) and mood (content, ecstatic, thoughtful, sleepy, shiny, grumpy). Bond and mood persist in `localStorage` as `ik:pet-rock`; "New rock" resets. Wobbling and hopping are skipped under reduced motion.

## Accessibility
The rock is a real button labelled "Pet the rock"; all actions are buttons with visible focus; captions are a polite live region.

## Remix ideas
- A moss-covered garden stone with a tiny snail friend and cottagecore colours.
- A neon vaporwave crystal that changes hue with its mood.
- A haunted tombstone rock with ghostly one-liners.
