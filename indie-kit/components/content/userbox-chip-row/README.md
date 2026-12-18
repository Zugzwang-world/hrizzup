# Userbox chip row
A wrapping row of two-part chips, an icon or flag block plus a label, that open a longer line about each one when pressed.

## What it is
The "userbox" habit from old forums, rebuilt as chunky pixel chips: a coloured square with a tiny icon on the left, a short label on the right. Press one and the full story shows under the row.

## Seen on
[zhongvie.neocities.org](https://zhongvie.neocities.org/): a chip row with flag or icon plus label (game dev, coffee, personality type). Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-userbox-chip-row` - root card
- `__who`, `__avatar`, `__name`, `__tag` - profile header
- `__row` - list of chips; `__chip` is a button with `__icon` and `__label`
- modifiers `--blue`, `--brown`, `--violet`, `--flag`... set the icon block colour
- `__more` - live text for the pressed chip (`data-ik-more` on each chip)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-pixel` | fonts |
| `--ik-card`, `--ik-ink` | card and text colour |
| `--ik-edge` | outlines and hard shadows |
| `--ik-accent` | card shadow, focus ring |
| `--ik-chip-h`, `--ik-chip-bg` | chip height and face |

Slots: add a chip by copying an `li`, picking a colour modifier and drawing a 16x16 icon.

## Behaviour
Pressing a chip sets `aria-pressed` and prints its `data-ik-more` text; pressing again clears it. Nothing is stored. Reduced motion removes the hover lift.

## Accessibility
Real buttons with visible focus; state is exposed via `aria-pressed`; the output is a polite live region. Icons are decorative.

## Remix ideas
- Soft pastel pill chips with emoji-free sparkle icons.
- Terminal tags like `[lang:rust]` with a monochrome green look.
- Sticker-sheet version: chips tilted at random angles on a laptop lid.
