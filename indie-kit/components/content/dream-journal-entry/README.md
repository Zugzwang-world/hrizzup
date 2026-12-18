# Dream journal entry
Midnight dream diary entry with tags, a clarity meter and a slider that makes the words fade like a fading memory.

## What it is
A diary post for the weird things your brain does at night. Date, time of waking and tag chips on top, a long entry in the middle, and a small "time since waking" slider that blurs words out one by one.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-dream-journal-entry` - root and tokens
- `__head`, `__meta`, `__tag` (`--b`, `--c`), `__title` - heading block
- `__body` - the entry, marked `data-ik-fade`; the script wraps each word in a `__w` span
- `__panel`, `__fade`, `__slider`, `__readout` - the memory slider
- `__stats` and `__clarity` - details and a clarity meter
- `__foot` - tip line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | fonts |
| `--ik-card`, `--ik-text`, `--ik-muted` | surface and text |
| `--ik-glow`, `--ik-glow-2` | accent colours |
| `--ik-line` | borders |
| `--ik-fade-speed` | how long each word takes to fade |

Slots: date line, tags, title, the dream text, stat lines, footer.

## Behaviour
Moving the slider fades up to 90 percent of the words in a fixed pseudo-random order, so the same words always go first, and lowers the clarity meter. Nothing is stored. Reduced motion makes the fade instant.

## Accessibility
The whole entry is exposed once in a visually hidden span while the faded word spans are `aria-hidden`, so assistive tech is never given a half-erased text. The slider is a normal range input.

## Remix ideas
- A parchment grimoire with ink-bleed fading instead of blur.
- A terminal "memory dump" with characters turning into dots.
- A pastel sticky-note version where words fall off like petals.
