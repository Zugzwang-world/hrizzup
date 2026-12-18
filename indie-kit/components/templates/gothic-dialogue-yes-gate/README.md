# Gothic dialogue gate with a single YES
A dark, theatrical entrance where the place itself speaks and the only way in is YES.

## What it is
A whole-page starter template for a moody splash page: a swaying, blinking cloaked figure, an italic title, a short conversation in dash-divided lines, one YES link and a whisper underneath.

## Seen on
[sicksadlibrary.neocities.org](https://sicksadlibrary.neocities.org): borrowed the centred gate structure and its eerie consent-to-enter mood; all text and art here are our own.

## Anatomy
1. `__figure` (`__eye`): looping figure drawing (`splash-enter-page`).
2. `__title`: page heading (`splash-enter-page`).
3. `__dialogue`: the spoken lines (`rpg-dialogue-box`), with `__divider` lines (`divider-pixel-set`) and the `__ask` question.
4. `__gate` (`__yes`): the lone YES link (`consent-gate-yes-button`).
5. `__whisper`: a small aside under the door.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | background behind the gate |
| `--ik-ink` | main text |
| `--ik-dim` | dividers and whisper |
| `--ik-accent` | YES border and hover |
| `--ik-glow` | the question and eyes |
| `--ik-heading-font` | title and button |
| `--ik-body-font` | dialogue |
| `--ik-blink-speed` | blink interval |

Slots: figure, title, dialogue lines, YES link target, whisper.

## Behaviour
No script. The figure sways slowly and blinks every few seconds in CSS; reduced motion stops both.

## Accessibility
Lines read in order as paragraphs; dividers are hidden from screen readers; YES is a link with a visible focus ring; nothing flashes.

## Remix ideas
- A cheerful bakery version: a talking loaf asks if you are hungry.
- A sci-fi airlock: terminal-green lines and a CONFIRM button.
- A paper-theatre look with a red curtain and cut-out figure.
