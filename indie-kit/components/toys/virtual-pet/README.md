# Virtual pet
A pocket handheld with a pixel-ish LCD pet you can feed, play with and put to bed.

## What it is
A tiny creature that gets hungry, bored and sleepy over time. Three round buttons feed it, play with it and put it to sleep; a link hatches a fresh one. Its mood shows in its face and in the caption.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [caitsith.neocities.org](https://caitsith.neocities.org/) - Four small tamaNOTchi pet images, each linking to its pet page.
- [gify.pet](https://gify.pet/) - Embeddable pets with name, element, sprite type, map and colour options carried in the address.
- [ginacities.com](https://ginacities.com/) - 'My pet doggy' section with embedded Godot game to adopt a dog.
- [shens.world](https://shens.world/) - Click-to-feed 'tamaNOTchi' images.
- [wygolvillage.neocities.org](https://wygolvillage.neocities.org/) - Six or seven tamaNOTchi pet buttons linking to external feeding pages, plus gifypet and hammyhome.
- [alicesdumbstuff.neocities.org](https://alicesdumbstuff.neocities.org/main/main.html) - Tamagotchi-style click-to-feed element presented with a scrolling banner.

## Anatomy
- `.ik-virtual-pet` - root, settings in `data-ik-name` and `data-ik-tick`
- `__shell` - the plastic egg; `__brand` the logo line
- `__screen` - LCD with `__hud` (three `__meter` bars), `__room` (carries `data-mood`), `__say` caption
- `__pet` with `__ear`, `__eye`, `__mouth`, `__cheek` parts; `__snack`, `__ball`, `__moon`, `__zs` props
- `__buttons` with `__btn`; `__reset`; `__age`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-shell`, `--ik-shell-dark`, `--ik-shell-light` | the egg plastic |
| `--ik-lcd`, `--ik-lcd-dark` | screen background and ink |
| `--ik-pet` | the creature's colour |
| `--ik-button`, `--ik-button-dark` | button colours |
| `--ik-pet-size` | size of the pet |
| `--ik-bounce` | bounce speed |

Slots: the pet's name (`data-ik-name`), tick length in ms (`data-ik-tick`), the brand line, caption texts in `script.js`.

## Behaviour
Every tick food, fun and rest drop (rest recovers while asleep). The room's `data-mood` selects the face. State is saved in `localStorage` under `ik:virtual-pet`; "hatch a new pal" resets it. Timers pause while the tab is hidden. With reduced motion the bounce and prop animations stop; the meters and captions still change.

## Accessibility
Real buttons with visible focus; Sleep exposes `aria-pressed`; the caption is a polite live region. The meters are decorative because the caption and mood say the same thing.

## Remix ideas
- A graveyard-pink gothic pet with bat ears and a coffin-shaped shell.
- A sleek monochrome space-station pocket pet with a green terminal font.
- A tiny garden creature that sits in a flowerpot instead of an egg.
