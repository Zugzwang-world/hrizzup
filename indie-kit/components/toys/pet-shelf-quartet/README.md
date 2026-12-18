# Pet shelf quartet
Four pixel pets in egg-shaped keychain screens on a shelf; each egg links to its pet page where you feed, play with and tuck in the pet.

## What it is
A shelf of four tiny virtual pets. The eggs hop quietly on their little green screens; click one to open its page with a big picture, a blurb, two meters and three buttons. Pets get hungry and bored slowly, even for the ones you are not looking at.

## Seen on
[caitsith.neocities.org](https://caitsith.neocities.org/): four small virtual-pet images, each linking to its pet page. This is an original rebuild of the idea, with our own code and pixel art.

## Anatomy
- `.ik-pet-shelf-quartet` - root
- `__shelf` with `__egg` links (`data-pet`), each holding `__lcd` and `__name`
- `__shelfboard` - the wooden board
- `__page` with `__view`/`__big`, `__pname`, `__blurb`, `__mood`, `__stats`/`__bar`, `__actions`

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark` | shelf |
| `--ik-wall`, `--ik-ink` | card and text |
| `--ik-lcd`, `--ik-lcd-ink` | pet screens |
| `--ik-accent` | buttons, bars, title |
| `--ik-egg` | egg colour |
| `--ik-font`, `--ik-px-font` | fonts |
| `--ik-hop-time` | idle hop |

Pets are 12 by 10 pixel grids in the `PETS` object: one letter per pixel, mapped to a palette. Add a fifth pet by adding a grid, a palette and a link.

## Behaviour
Every 4 seconds all pets lose a little belly and fun (less while napping). Feed, play and nap change them. Stats are stored in `localStorage` (`ik:pet-shelf-quartet`); a pet that was away loses a little more, capped. The timer pauses while the tab is hidden. Reduced motion stops the hopping.

## Accessibility
Real links and buttons, mood stated in words, meters decorative with the numbers conveyed by the mood line.

## Remix ideas
- Sea creatures in jar lids on a bathroom shelf.
- Spooky familiars in bell jars.
- Seasonal pets that change sprites on holidays.
