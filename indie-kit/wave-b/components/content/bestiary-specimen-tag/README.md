# Bestiary specimen tag entry
A creature-feature field entry on taped paper: numbered tag, sketch, facts, rating meters and a one-time "I've seen one" sighting counter.

## What it is
One page of a home-made monster guide: a tilted card taped to the page, with an arrow-shaped number tag, the creature's name and mock-Latin name, a quick field sketch, habitat and diet facts, three silly ratings, and a button visitors press to log that they have spotted one too.

## Seen on
- [clownfred.zone](https://clownfred.zone): its update log announces a series of creature feature pages. Ours is an original rebuild of the idea, with an invented creature.

## Anatomy
- `.ik-bestiary-specimen-tag`: root card (tape strip via `::before`), holds tokens and `data-ik-id`
- `__head` with `__no` (number tag), `__name`, `__latin`
- `__body` grid with `__sketch` (inline SVG and caption), `__facts` (definition list), `__stats` (meters)
- `__foot` with `__spot` (button) and `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-accent` | creature name, meters, focus ring |
| `--ik-accent-2` | fact labels and the button |
| `--ik-tag` | number tag and tape |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-hand` | font stacks |
| `--ik-speed` | button press speed |

Slots: feature number, name, Latin name, sketch, facts, meters, starting sighting count (text in `__count b`), `data-ik-id`.

## Behaviour
Pressing "I've seen one!" adds one to the count, disables the button and remembers it in `localStorage` under `ik:bestiary-specimen-tag:<id>`, so a visitor counts once per browser. Reduced motion drops the button's press transition.

## Accessibility
Real button with dashed focus ring; count lives in a polite live region; meters carry text fallbacks; the sketch has an image label.

## Remix ideas
- "Make it a spooky cryptid file: black paper, red stamp CLASSIFIED, the meters as skulls."
- "Turn it into a pastel creature-adoption card with a heart-shaped number tag."
- "Style it as a museum specimen label with a brass frame and typewriter text."
