# Midnight indigo toy hub
A playful night-sky home page: tiny gate, text nav, animated icon doors, colour/sound/classic toggles and a virtual pet.

## What it is
A complete starter home page for someone who wants a toy cupboard of a website. It opens with a small "enter" gate, then a row of text links, four icon doors, a settings trio and a pet that gets hungry. All names and art are invented.

## Seen on
- [melonking.net](https://melonking.net) - borrows its structure and mood: the tiny entrance, text link row, icon buttons and the colour/sound/classic toggle trio. Ours is an original rebuild.

## Anatomy
1. `__gate` - greeting, sound notice, enter link (kit pattern: `splash-enter-page`)
2. `__nav` - seven text links (`navbar-button-row`)
3. `__icons` - four animated icon doors (`icon-button-nav`)
4. `__settings` - colour lamp, radio and monitor toggles (`site-settings-panel`)
5. `__pet` - a feedable pet (`virtual-pet`)
6. `__lost` - link to a custom missing page (`not-found-404`)
7. `__footer` - sign-off line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-surface-2` | page and panel colours |
| `--ik-text` | body text |
| `--ik-accent`, `--ik-accent-2` | headings, links, pet |
| `--ik-border` | bevels and borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-glow` | gate glow |

Slots: every section's text, the nav links, the pet's name. `data-ik-colour` on the root picks one of three palettes.

## Behaviour
The colour lamp cycles three palettes, the radio turns on a synthesised chime (WebAudio, only after a click), the monitor switches to a plain classic look. Feeding the pet raises a meter that slowly falls. Choices are stored in `localStorage` under `ik:midnight-indigo-toy-hub`. Reduced motion removes all animation and smooth scrolling.

## Accessibility
Toggles are real buttons with `aria-pressed`; the pet's mood is a polite status line. Sound is off by default. Colours keep high contrast in all three palettes.

## Remix ideas
- Swap the indigo for a warm kitchen-yellow and turn the pet into a houseplant.
- Make the gate a full-screen door that opens on enter.
- Replace the star with your own pixel mascot and add a fourth palette.
