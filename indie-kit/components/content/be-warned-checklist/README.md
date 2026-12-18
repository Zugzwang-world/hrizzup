# Be-warned checklist
A cheeky 'this site may contain' warning list you tick off, with a desktop-only note, a goop meter and a gate button.

## What it is
An entrance notice that treats site caveats as a joke checklist. Each warning has a funny aside; ticking them fills a slime meter and finally unlocks the "let me in" button. A yellow strip recommends desktop viewing.

## Seen on
[bridget.party](https://bridget.party/): a playful list of what the site may contain plus a desktop recommendation. Ours is an original rebuild of the idea, with our own art and copy.

## Anatomy
- `.ik-be-warned-checklist` - root panel and tokens
- `__goop` - dripping slime header (decorative)
- `__kicker`, `__title` - heading
- `__list`, `__item`, `__box`, `__tick`, `__text` - one checkbox row each
- `__note` - the desktop recommendation; `__bar`, `__meter`, `__fill`, `__count` - progress
- `__enter`, `__all`, `__result` - buttons and message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body` | fonts |
| `--ik-bg`, `--ik-ink` | panel and text |
| `--ik-goop`, `--ik-goop-dark` | slime colours |
| `--ik-tape` | warning strip |
| `--ik-edge`, `--ik-muted` | outlines and asides |

Slots: warnings, asides, note text, result text.

## Behaviour
Each tick updates the meter and count; when all five are on, the enter button unlocks. "Accept all" toggles every box. Nothing is stored. Reduced motion stops the drips and fades.

## Accessibility
Native checkboxes (visually replaced but focusable with a visible ring), polite live region for progress, high contrast text.

## Remix ideas
- Pastel "fragile, handle with care" version with bubble wrap meter.
- Terminal licence prompt: `[y/N]` per warning.
- Haunted house sign with candles that light as you accept.
