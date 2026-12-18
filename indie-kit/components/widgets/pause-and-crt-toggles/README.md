# Pause, CRT and clutter toggles
Three explained switches for pausing flashing, old-telly scanlines and busy sidebar bits, with a live monitor preview.

## What it is
A dedicated settings page for a loud, decorated personal site. Each switch has a plain-language reason beside it, and a mock monitor shows the effect straight away.

## Seen on
[frammyjammy.com](https://frammyjammy.com/settings): a settings page of three toggle buttons with short explanations for pausing flashing animation, CRT scanline/shadow effects, and hiding sidebar screens and rainbow text. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-pause-and-crt-toggles` - root; the script adds `--calm`, `--crt`, `--plain` modifiers
- `__panel`, `__title`, `__intro`, `__list`, `__row` - the settings column
- `__switch` (with `__knob`, `__state`), `__name`, `__why` - one setting
- `__monitor`, `__screen` and the preview parts (`__rainbow`, `__new`, `__side`, `__tv`, `__body`, `__marquee`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-card`, `--ik-edge` | surfaces and borders |
| `--ik-text`, `--ik-muted` | text |
| `--ik-pink`, `--ik-cyan`, `--ik-on` | accents |
| `--ik-font` | body font |
| `--ik-flash-time` | flash period |

Slots: the intro, each setting's name and reason, the preview content. On a real site, move the three modifier classes to `<html>` so every page obeys them.

## Behaviour
Clicking a switch toggles a modifier class on the root and stores all three choices in `localStorage` (`ik:pause-and-crt-toggles`). With no saved choice and reduced motion requested, flashing starts paused.

## Accessibility
`role="switch"` with `aria-checked`, text state labels (not colour alone), visible focus ring. Flashing is slower than 3 per second and can be paused.

## Remix ideas
- An amber monochrome terminal settings screen.
- A kawaii pastel version where the switches are star toggles.
- A bedroom-wall poster look with sticker switches.
