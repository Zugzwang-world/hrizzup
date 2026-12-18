# Parchment scroll box
A text box styled as an aged parchment scroll with wooden rods, a wax seal and a button that rolls it up and unrolls it.

## What it is
A scroll for announcements, rules or lore. Paper is stained with gradients; two wooden rods with brass caps frame it; a wax seal sits in the corner. The button rolls the paper up between the rods.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-parchment-scroll-box` - root; add `data-ik-start="rolled"` to begin closed
- `__rod` with `--top` and `--bottom` - the rods
- `__sheet`, `__inner`, `__text` - the paper and its content (the sheet animates its grid row)
- `__title`, `__sign` - heading and signature lines
- `__seal` - the wax seal
- `__toggle` - the roll button

## Customise
| Token | Controls |
|---|---|
| `--ik-parchment`, `--ik-parchment-dark` | paper and its edge |
| `--ik-ink`, `--ik-ink-accent` | text and heading colours |
| `--ik-rod`, `--ik-rod-light`, `--ik-knob` | rods and end caps |
| `--ik-seal` | wax colour |
| `--ik-font` | font stack |
| `--ik-unroll-time` | roll speed |

Slots: all text, the seal letter, and the two button labels (`data-ik-open-label` sets the closed label).

## Behaviour
The script flips a `--rolled` class and `aria-expanded`, swaps the button label and makes the rolled paper `inert`. Nothing is stored. With reduced motion the scroll snaps open and shut.

## Accessibility
Button is keyboard operable with a visible focus ring; state is exposed with `aria-expanded`; hidden text cannot be tabbed into.

## Remix ideas
- Papyrus-and-lapis scroll for an ancient-museum fan page.
- A futuristic data-scroll in green terminal glow.
- A torn-notebook page rolled on a pencil.
