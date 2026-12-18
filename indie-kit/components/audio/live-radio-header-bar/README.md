# Live radio header bar
A wooden radio strip across the top of a page with an OFFLINE/LIVE lamp, a glowing dial with needle, three stations and a go-live button.

## What it is
A site "radio" that lives in the header. It starts OFFLINE; press go live and the lamp lights red, a little tuning hiss plays and a synthesized station loops. Slide the tuning control to swing the needle to another station.

## Seen on
- [gamera.neocities.org](https://gamera.neocities.org/): a header radio bar with an OFFLINE/LIVE indicator and a play button. Ours is an original rebuild of the idea, with our own cabinet art and stations.

## Anatomy
- `.ik-live-radio-header-bar` - root and tokens
- `__bar` - the wooden header, containing `__plate` (brand), `__lamp` (with `__bulb`), `__dial` (`__scale`, `__needle`, `__now`, `__tune`), `__play`, `__vol`
- `__page`, `__links`, `__post` - the sample page below

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-dark` | cabinet |
| `--ik-brass` | plate and button |
| `--ik-glass`, `--ik-glass-ink` | dial |
| `--ik-live`, `--ik-off` | lamp and needle |
| `--ik-page`, `--ik-page-ink` | page below |
| `--ik-font`, `--ik-serif` | fonts |
| `--ik-needle-time` | needle swing |

Slots: brand plate, the `STATIONS` array in `script.js`, page content.

## Behaviour
Go live starts the current station through WebAudio and flips the lamp; sign off stops it. Changing the tuning swaps station, adds a short hiss while live and moves the needle. Nothing is stored. With reduced motion the needle jumps and the lamp stops glowing.

## Accessibility
Status lamp text, toggle button with `aria-pressed`, labelled sliders, visible focus ring, AA contrast.

## Remix ideas
- A pocket transistor radio with a telescopic aerial icon.
- Neon sign style bar with a pulsing ON AIR box.
- Spaceship console with a green phosphor frequency readout.
