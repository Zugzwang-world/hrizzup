# Recipe card
A cream index-card recipe with tick-off ingredients, a servings scaler that rewrites the amounts, numbered steps and a tip.

## What it is
A family recipe the way it would sit in a tin: a ruled card with a dashed inner border, a handwritten "from the kitchen of" line and a sticky-note tip. Visitors can tick off ingredients as they cook and change the number of servings.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-recipe-card` - root, tokens, `data-ik-base` (servings the amounts are written for)
- `__head` - `__from`, `__title`, `__meta` (with the `__count` number)
- `__ing` - ingredients: `__scale` (`__step` buttons and `__servings`) and `__list` of checkbox labels; each amount is a `__qty` with `data-qty` and `data-unit`
- `__steps` - the numbered method and the `__tip`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand-font` | printed and handwritten fonts |
| `--ik-card`, `--ik-ink` | card and text |
| `--ik-line`, `--ik-rule` | ruled lines and meta rules |
| `--ik-accent` | title and amounts |
| `--ik-check` | ticks and step badges |
| `--ik-border` | card edge |

Slots: each ingredient's `data-qty` is the amount for the base servings; `data-unit` is the unit text (`eggs` and `pears` are pluralised by the script).

## Behaviour
Plus and minus change servings between 1 and 12; every amount is multiplied and rounded to the nearest quarter (to the nearest 5 once above 20). Ticked ingredients fade and strike through. Nothing is stored.

## Accessibility
Native checkboxes with visible focus, labelled step buttons that become disabled at the ends, an ordered list for the method. No motion.

## Remix ideas
- A greasy-spotted diner order pad with a green-and-white check pattern.
- A chalkboard menu version with white handwriting and a pastry doodle.
- A sleek dark "cooking mode" with huge text and a screen that stays high contrast.
