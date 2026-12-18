# Splash enter page
An old-school entrance page: starfield, big title, warnings, best-viewed-in note and a bevelled ENTER button that opens double doors onto the real site.

## What it is
The "front door" of a personal site. Visitors see a chrome-gradient title, a hazard-tape strip, a dashed warning box with a joke footnote, a pulsing ENTER button, a fake browser-requirements line and a visitor counter. Pressing ENTER slides two doors shut across the screen, then reveals a small inside page with a menu and a link back to the door.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/) - Entrance page with a title image, then a short bulleted list of notices (needs JavaScript, animated GIFs, profanity, very blue colours, no autoplay) under a…
- [aliceinavocadoland.neocities.org](https://aliceinavocadoland.neocities.org/) - Entrance with content warnings (flashing images, autoplay music, regional notice) before the visitor chooses a way in.
- [blamensir.neocities.org](https://blamensir.neocities.org/) - Guide page with viewing instructions, an audio warning and a single entry prompt phrased as approaching the monastery.
- [blinkie-net.neocities.org](https://blinkie-net.neocities.org/) - Warning about bright colours, flashing, profanity, desktop-best; all-caps prompt to click a character gif to enter.
- [bugkisser.neocities.org](https://bugkisser.neocities.org/) - Gate page where the way in is a GIF under an 'oops, you died!' line.
- [fish2fish.neocities.org](https://fish2fish.neocities.org/) - Minimal gate: short line, greeting heading and one clickable fish image that is the only way in.

## Anatomy
- `.ik-splash-enter-page` - root; gets `is-opening` while the doors move
- `__splash` - the entrance; `__door--l` / `--r` are the sliding doors; `__content` holds `__tape`, `__hello`, `__title`, `__sub`, `__warn` (`__fine`), `__enter`, `__best`, `__counter`
- `__inside` - hidden until entered: `__welcome`, `__menu`, `__note`, `__back`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | body and counter fonts |
| `--ik-bg`, `--ik-star` | sky and star colours |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-c` | the title gradient stops |
| `--ik-text` | body text |
| `--ik-warn` | warning yellow |
| `--ik-btn` | button grey |
| `--ik-door` | door colour |
| `--ik-open-time` | door slide time |

Slots: title, tagline, warning text, browser line, counter digits, inside menu.

## Behaviour
ENTER closes the doors, waits about a second, then swaps the splash for the inside page and moves focus to its first link. "Back to the front door" returns and focuses ENTER. With reduced motion the swap is instant and the button stops pulsing. Nothing is stored.

## Accessibility
ENTER is a real button; focus moves sensibly on each swap. The hazard tape is hidden from screen readers. The button's colour change is a slow two-state pulse (once every 1.8 seconds), under the flash limit.

## Remix ideas
- A pastel "welcome to my bedroom" door with a hand-drawn knob.
- A sci-fi airlock with hazard lights and a keypad.
- A gothic cathedral door that opens with a creak (opt-in sound).
