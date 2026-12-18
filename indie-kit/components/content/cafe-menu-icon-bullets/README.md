# Cafe menu with icon bullets
A pretend cafe menu of repeated blocks: icon header, drawn-bullet item list, a full-width illustration and a small clover note, with a tray you can fill.

## What it is
A menu page where every section is the same little recipe: an icon and heading, a list whose bullets are tiny drawn icons (cup, leaf, bun), one wide picture and a note on a green bar. Items are tappable, so the demo keeps a running tray total.

## Seen on
[nyaa.neocities.org](https://nyaa.neocities.org/cafe): A cafe page built from repeated entry blocks: an icon header, a bulleted item list with icon bullets, a full-width illustration and a small clover note. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-cafe-menu-icon-bullets` - root
- `__entry` - one repeated block (`--hot`, `--cold`, `--bake`)
- `__head`, `__icon`, `__name-h` - icon header
- `__list`, `__item`, `__bullet` (`--cup`, `--leaf`, `--bun`), `__name`, `__price` - item rows
- `__art` - the full-width illustration
- `__note`, `__clover` - the small note
- `__tray` - the live total

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | menu paper |
| `--ik-ink` | text |
| `--ik-line` | drawn outline colour |
| `--ik-accent` | green accent |
| `--ik-pick` | picked-item highlight |
| `--ik-note` | clover note background |
| `--ik-display` | heading font |
| `--ik-body` | body font |

Slots: menu title, block heading and header icon, item names and prices (data-ik-price), illustration SVG, clover note text.

## Behaviour
Each item is a toggle button; the script adds up the prices of the pressed ones and writes the tray line. Nothing is stored and nothing animates.

## Accessibility
Items are real buttons with `aria-pressed`; the tray is a polite live region; illustrations are hidden from screen readers; focus rings are thick green.

## Remix ideas
- A chalkboard menu: dark slate, chalk-white lines and hand-lettered prices.
- A tiny ramen counter with bowl bullets and a paper-lantern illustration.
- A plant-shop price list using sprout bullets instead of cups.
