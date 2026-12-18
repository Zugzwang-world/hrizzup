# Device timeline grid

## What it is
A collector's timeline laid out as a grid: one card per device, in year order, each with a year tag, a little CSS-drawn disc player, the model name and a one-line memory. Good for any "everything I've owned" page.

## Seen on
- [crystalsweb.neocities.org](https://crystalsweb.neocities.org): a grid timeline of portable disc players by year. Ours is an original rebuild of the idea, with our own code, art and invented models.

## Anatomy
- `.ik-device-timeline-grid`: the panel, holding the tokens.
- `__title`, `__intro`: heading and a short line.
- `__list` (an `ol`): the responsive grid; `__item` is one card.
- `__year`, `__art` with `__disc`, `__name`, `__note`: the card's parts.

## Customise
Change the `--ik-*` tokens on `.ik-device-timeline-grid`: `--ik-font`, `--ik-bg`, `--ik-text`, `--ik-accent`, `--ik-line`, `--ik-card-bg`, `--ik-year-bg`, `--ik-year-color`, `--ik-disc`, `--ik-spin-time`, `--ik-gap`. Add or remove `li` cards freely; the grid wraps by itself.

## Behaviour
No JavaScript. Hovering or focusing inside a card spins its disc.

## Accessibility
The cards are an ordered list in year order. The disc pictures are `aria-hidden`. With reduced motion the discs never spin.

## Remix ideas
- Swap the disc for a cassette or a handheld console drawn in CSS.
- Add a "still works" or "broken" badge to each card.
