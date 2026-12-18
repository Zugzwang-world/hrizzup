# Comfort pet card
An adopted-pet card with an original newt you comfort by patting, humming or tucking in, filling a five-heart meter.

## What it is
A small sidebar-sized card for an adopted pet: a name plate, an "adopted on" line, a window where the pet sits
on its pebble, a five-heart comfort meter, a speech line and three gesture buttons. The demo pet is Pip, an
invented pebble newt who dislikes rain. Nothing is fed or neglected: this pet only ever gets comforted.

## Seen on
- [spiritcellar.neocities.org](https://spiritcellar.neocities.org): an adopted pet introduced by name, with an invitation to visitors to give it a comforting gesture. Pet, art and words here are our own.

## Anatomy
- `.ik-comfort-pet-card` root (`--happy`, `--asleep`, `--wiggle` modifiers set by the script)
- `__head`: `__name` and `__adopted`
- `__window`: the inline SVG `__pet` (`__pebble`, `__skin`, `__spot`, `__eyes` with `__eye` and `__eye-shut`, `__mouth`, `__blush`) and the `__float` symbol
- `__meter`: `__hearts` and the text `__level`
- `__says`: the pet's reply
- `__actions`: three `__btn` buttons with `data-ik-gesture` of `pat`, `hum` or `tuck`
- `__total` with `__count`

## Customise
| Token | What it sets |
|---|---|
| `--ik-card-bg` | card face colour |
| `--ik-card-edge` | border, shadow and button colour |
| `--ik-ink` | text colour |
| `--ik-accent` | name, counts and hover colour |
| `--ik-window-bg` | pet window background |
| `--ik-pet-skin` | pet body colour |
| `--ik-pet-spot` | spots, eyes and mouth |
| `--ik-heart` | full hearts and blush |
| `--ik-heart-empty` | empty hearts and button bevel |
| `--ik-font` | card font |
| `--ik-bob-time` | how long one gentle bob takes |

Content slots: the pet's name (`data-ik-name` on the root and the heading), species line, adopted line, opening
speech line, button labels, total line. Reply lines live at the top of `script.js` and use `{name}`.

## Behaviour
Each gesture adds a heart (up to five), writes a reply, floats a heart, note or "z" and wiggles the pet; "tuck in"
closes its eyes and slows its bob instead. At three hearts the pet blushes. A running total of comforts is stored
in `localStorage` under `ik:comfort-pet-card:count` (inside try/catch); the meter itself starts fresh each visit.
With reduced motion the pet does not bob or wiggle and the symbol appears still for a moment. No sound.

## Accessibility
Gestures are real buttons with dashed focus rings. The SVG has a text label, the hearts are hidden from screen
readers in favour of the "comfort: n of 5" text, and the pet's reply is a polite live region.

## Remix ideas
- "Make it a ghost in a jar on a dark card: blue glow, candle and hush buttons, stars instead of hearts."
- "Pixel version: a 16-colour palette, box-shadow pixel frog and chunky pixel hearts."
- "Kawaii stationery card: pastel gingham window, a round mochi pet and sticker-style buttons."
