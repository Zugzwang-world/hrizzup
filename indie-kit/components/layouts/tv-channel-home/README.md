# TV channel home
A wood-cased CRT television whose screen shows each site section as a channel, with number buttons, a knob and power.

## What it is
A homepage inside a television set: aerial, wooden cabinet, curved glass with scanlines, an on-screen channel number and a side panel of five keys, a tuner knob and a power button. Each channel is one section of the site.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tv-channel-home` - scene
- `__set`, `__ant`, `__body`, `__feet` - the cabinet
- `__bezel`, `__screen`, `__glass`, `__static`, `__osd` - the picture tube
- `__show`, `__ch` - channel content; channel 1 holds `__tonight`, an inline-SVG test card (`__card`) beside an on-now `__lineup`, then the `__crawl` strip
- `__panel`, `__btn`, `__knob`, `__power`, `__grille` - controls

## Customise
| Token | Controls |
|---|---|
| `--ik-wood` | cabinet wood colour |
| `--ik-wood-dark` | wood shadow |
| `--ik-wood-light` | wood highlight |
| `--ik-screen` | screen off colour |
| `--ik-glow` | screen text glow colour |
| `--ik-amber` | amber highlight |
| `--ik-panel` | control panel colour |
| `--ik-key` | button key colour |
| `--ik-font-screen` | screen font stack |
| `--ik-switch-time` | channel switch duration |

Slots: brand name; channel pages; channel button labels.

## Behaviour
Keys and the knob switch channel with a short static burst and turn the knob; the power button blanks and restores the picture. Nothing is stored. Reduced motion skips the static.

## Accessibility
Channel buttons use aria-pressed; the screen is a polite live region; the static burst is a quick fade that reduced motion removes; the power button hides the picture.

## Remix ideas
- Handheld portable TV in bright plastic with a carry strap.
- Green-phosphor security monitor with camera numbers.
- Space-age rounded TV in chrome with a reel of channel icons.
