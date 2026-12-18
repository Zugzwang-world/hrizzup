# Splash: notice, two doors
A content-warning list with two ways in: a hedgehog to click, or a plain text link.

## What it is
An entrance card. On the left, friendly warnings (flashing, sound, sad entries, mess). Beside them a hedgehog that wiggles, blinks and says "hop in!" when you point at it; below the warnings, a plain text link for people who want the calm route.

## Seen on
- [foggybear42.site](https://foggybear42.site/): a content-warning list followed by two ways in, an animated animal picture or a text link. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-notice-two-doors` - root card
- `__notes`, `__title`, `__list` - the warnings
- `__or`, `__text` - the plain link route
- `__critter`, `__svg`, `__eye`, `__say` - the picture link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-border` | card, text, outlines |
| `--ik-accent` | title, markers, links |
| `--ik-spike`, `--ik-face`, `--ik-cheek` | hedgehog colours |
| `--ik-font` | font |
| `--ik-wiggle-time` | wiggle speed |

Slots: the bullets, the link wording, the speech bubble, and the SVG (swap any creature).

## Behaviour
No script. CSS wiggles the hedgehog, blinks its eye every four seconds and shows the bubble on hover or focus. Reduced motion stops the movement.

## Accessibility
Warnings come first in reading order. Both links are real, labelled and focusable. No flashing, no sound.

## Remix ideas
- A moss-and-fog palette with a sleepy bear.
- Replace the stripes with a plain dark page for a gothic gate.
- Add a third small link for a "reduce motion" version of the site.
