# Houseplant pet roster
A roster of houseplants presented as pets, each with a drawn portrait, adoption stamp, thirst meter and a watering button.

## What it is
A collection page where every plant is a pet: a name, a one-line species joke, a round adoption stamp, and a water meter. Watering lifts the meter and the plant perks up; thirsty plants droop.

## Seen on
[starry-knight.neocities.org](https://starry-knight.neocities.org/): a section listed the owner's plants as pets with stamps. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-houseplant-pet-roster` - root section and tokens
- `__head`, `__title`, `__sub` - heading block
- `__list` and `__pet` - grid and one card per plant (`data-ik-thirst` is its starting water 0-100)
- `__stamp` - adoption seal; `__art` and `__plant` - inline SVG portrait
- `__name`, `__kind`, `__meter`/`__fill`, `__mood`, `__water` - text, meter and button
- `__reset` - lets a week pass

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and name fonts |
| `--ik-paper`, `--ik-ink` | card colours |
| `--ik-leaf`, `--ik-leaf-soft` | greens |
| `--ik-stamp` | stamp colour |
| `--ik-water`, `--ik-thirst` | meter colours |

Slots: plant names, species lines, stamp years, each `data-ik-thirst`, and the portrait SVGs.

## Behaviour
Water adds 30 points (max 100). Level sets the state: happy, ok or thirsty, which changes the pose, meter colour and mood line. Levels are kept in `localStorage` under `ik:houseplant-pet-roster`. Reduced motion removes the droop transition and splash.

## Accessibility
Real buttons labelled per plant, mood in a polite live region, contrast above 4.5:1, visible focus rings.

## Remix ideas
- Fish tank edition: each fish is a pet with a feed button.
- Dark greenhouse look with glowing mushroom pets.
- Swap the stamps for passport-style visa marks for a "plant travel log".
