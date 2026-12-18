# Splash: home directory
A near-empty night entrance: a poetic heading, a file-path subtitle and one blinking "/home" link.

## What it is
The opposite of a loud entrance. A shell prompt, two lines of poem, a path like a folder address, and one way in. Almost all of the frame is dark space.

## Seen on
- [freckleskies.neocities.org](https://freckleskies.neocities.org/): a near-empty entrance with a poetic heading, a path-style subtitle and one home link. Ours is an original rebuild of the idea, with our own text, art and code.

## Anatomy
- `.ik-splash-home-directory` - root
- `__path` - the prompt line
- `__title` - the poem heading
- `__sub` - the path subtitle
- `__enter`, `__caret` - the link and its block caret
- `__foot` - small footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | card background |
| `--ik-text`, `--ik-dim`, `--ik-accent` | text, prompt/path, link |
| `--ik-font`, `--ik-title-font` | fonts |
| `--ik-caret-time` | caret blink |

Slots: the poem, the path, the link text (e.g. `/enter`, `/garden`).

## Behaviour
No script. The caret blinks with a stepped CSS animation (slower than three times a second); reduced motion makes it still.

## Accessibility
Heading, path and link read in order; the prompt and slashes are `aria-hidden`; focus shows an outline; text contrast is above 7:1.

## Remix ideas
- Warm paper and ink instead of night colours, like a letter's return address.
- Type the heading out letter by letter.
- A second path line that changes with the time of day.
