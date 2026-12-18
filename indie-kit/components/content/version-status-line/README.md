# Version status line
A hardware-style status panel showing SERVER and CLIENT version numbers, LEDs, an uptime clock and a check-for-updates button.

## What it is
A header for software projects. The two version numbers sit side by side like a status bar, so visitors see at once what is current. The button pretends to ask the server and offers a client update.

## Seen on
- [waw-software.neocities.org](https://waw-software.neocities.org/): SERVER and CLIENT version numbers shown like a software status line. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-version-status-line` - root
- `__panel` - the grey housing
- `__cell` - one display, with `__led`, `__name` and `__ver` (an `output`, `data-part` names it)
- `__btn` - check or install button
- `__msg` - polite status line

## Customise
| Token | Controls |
|---|---|
| `--ik-panel` | housing colour |
| `--ik-lcd-bg`, `--ik-lcd-ink` | display colours |
| `--ik-label` | outside text |
| `--ik-led-ok`, `--ik-led-warn`, `--ik-led-off` | LED colours |
| `--ik-font` | font |
| `--ik-blink-time` | blink speed |

Slots: the version strings and the first message. A real site would fill the numbers from a file or API.

## Behaviour
Uptime counts up each second. The button waits briefly, then shows a newer client; pressing it again bumps the patch number. Nothing is stored. Reduced motion: no blink, uptime ticks per minute.

## Accessibility
Plain text values, status announced politely, buttons disabled while waiting.

## Remix ideas
- Amber CRT terminal strip with a blinking cursor.
- Tiny sticker badges: "server v2" and "client v1" like shields.
- Spaceship console with dials instead of text.
