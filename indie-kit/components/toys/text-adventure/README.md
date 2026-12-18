# Text adventure engine
A tiny choose-your-path engine on a green terminal, with a short sample story.

## What it is
Scenes are plain data. Each scene has text, an optional item to pick up and a list of choices; a choice can need an item before it unlocks. The sample, "The Midnight Arcade", is a five-minute fetch quest involving a raccoon, a flashlight and a golden joystick.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [arkmsworld.neocities.org](https://arkmsworld.neocities.org/front_porch.html) - Page-to-page navigation by direction (path west, trail east, grass south, enter), each leading to a new scene.
- [eggramen.neocities.org](https://eggramen.neocities.org/) - Second-person narration, In front of you is EGGRAMEN, with verb links Inspect ramen, Go home.

## Anatomy
- `.ik-text-adventure` - root and tokens
- `__bar`: `__dots`, `__title`, `__restart`
- `__body`: `__screen` (the log, with `__entry` lines and a `__cursor`), `__side` (`__where` location name, `__art` ASCII picture of the current scene, `__inv` pockets, `__moves` counter)
- `__choices`: `__choice` buttons, numbered

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | screen background |
| `--ik-ink`, `--ik-dim`, `--ik-hot` | text, faded text, highlights |
| `--ik-bar`, `--ik-frame` | title bar and borders |
| `--ik-choice-bg` | choice buttons |
| `--ik-font` | font |

Slots: the `SCENES` object at the top of `script.js` (`text`, `where`, `art`, `give`, `end`, `choices` as `[label, target, needsItem, lineShown]`), the title.

## Behaviour
Choosing a scene appends your move and the next scene to the log, which scrolls to the end. Items go into the pocket list; a choice requiring a missing item stays disabled and says what it needs. Progress (scene, items, last twelve log lines) is saved under `ik:text-adventure` in `localStorage`; Restart clears it. Number keys 1 to 9 choose. The side panel's little monitor redraws an ASCII picture for each scene, and the move counter keeps a running total. The cursor blinks once a second unless reduced motion is set.

## Accessibility
The log is a focusable `aria-live="polite"` region, every choice is a real button, and locked choices are disabled with the reason in their text. The ASCII picture is a `role="img"` with the location as its label, so screen readers hear the place name instead of punctuation. Text is bright green on near-black.

## Remix ideas
- A parchment-and-ink gothic crypt crawl with a candle-lit palette.
- A cosy cottagecore errand story about delivering a jar of jam.
- A pastel dating-sim style version with a portrait panel in the side column.
