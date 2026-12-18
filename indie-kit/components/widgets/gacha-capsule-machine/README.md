# Capsule machine
A pink capsule vending machine: turn the crank, open the capsule that drops out and collect ten tiny prizes on a shelf.

## What it is
A glass dome full of tumbling capsules, a big crank, and a chute. Turning the crank drops one capsule into the tray; pressing it opens it and reveals a random prize with a rarity. Prizes you have found are saved on a little wooden shelf, with a counter when you get doubles.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [jamesland.org](https://jamesland.org/) - Prize machine with sound clip and image button.

## Anatomy
- `.ik-gacha-capsule-machine` - root, holds the tokens
- `__unit` - the machine: `__sign`, `__dome` (`__pile` with script-made `__cap` capsules, `__shine`), `__body` (`__crank` with `__knob`, `__chute` with `__flap` and `__drop`), `__feet`
- `__side` - `__card` (`__prize`, `__rarity`, `__name`, `__blurb`), `__shelfhead` with `__tally`, `__shelf` of `__slot` items, `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-body`, `--ik-body-dark` | machine paint |
| `--ik-glass` | dome tint |
| `--ik-ink` | outlines and text |
| `--ik-card` | reveal card |
| `--ik-accent` | sign and crank knob |
| `--ik-cap-a` to `--ik-cap-e` | capsule colours |
| `--ik-font`, `--ik-title-font` | font stacks |

Slots: the `PRIZES` list in `script.js` (name, shape, rarity, colour, blurb), the `SHAPES` paths and the `WEIGHT` odds, the sign text.

## Behaviour
The crank rattles the capsules for under a second, then picks a prize by weighted chance (60 common, 30 rare, 10 super). The capsule has to be opened before the crank can be turned again. Finds are saved as counts in `localStorage` under `ik:gacha-capsule-machine`; "Empty the shelf" clears them. Reduced motion turns off the rattle, the spin, the fall and the pop, and the result appears at once.

## Accessibility
Crank, capsule and reset are real buttons with labels and visible focus; focus moves to the capsule when it drops and back to the crank after opening. The reveal card is a polite live region and the shelf has a text summary. Rarity is spelled out as well as shown.

## Remix ideas
- A moody gothic vending cabinet that dispenses tiny charms.
- A pixel arcade claw with the same prize shelf.
- A bakery gumball machine that gives out sticker sweets.
