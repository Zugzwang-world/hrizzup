# Webmaster awake indicator
Shows whether the site owner is likely awake from their local time: a window sky, a clock, a 24-hour strip and a slider to peek at other hours.

## What it is
A small "is the webmaster awake?" widget. It works out the owner's local time from a UTC offset, picks a state (awake, groggy, asleep) from their usual sleep hours, and shows it with a sun-and-moon window and some advice about when a reply is likely.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-webmaster-awake-indicator` - root, with `data-ik-offset`, `data-ik-city`, `data-ik-sleep-start`, `data-ik-sleep-end`
- `__window` with `__stars`, `__body` (sun or moon), `__hills`, `__bar` frame bars
- `__panel`: `__title`, `__where`, `__clock`, `__verdict`, `__tip`
- `__strip` with `__zzz` (sleep hours) and `__mark` (now), `__scale`
- `__travel` / `__slider` and `__btn`
- script-set attributes: `data-ik-state`, `data-ik-phase`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-clock-font` | text and clock fonts |
| `--ik-panel`, `--ik-text` | panel colours |
| `--ik-accent` | title, strip marker, button |
| `--ik-awake`, `--ik-asleep` | verdict colours |
| `--ik-frame` | window frame |
| `--ik-sleep-band` | sleeping hours |
| `--ik-sky-time` | sky transition |

Slots: the data attributes above, the name in the sentence, and the advice lines in `script.js`.

## Behaviour
The script converts the visitor's clock to the owner's time using the offset (no daylight-saving rules, change the offset by hand), then sets the verdict, sky and strip. It re-checks every 20 seconds and stops while the tab is hidden. The slider previews any hour; "Back to right now" returns. Nothing is stored. Reduced motion removes the sky transitions.

## Accessibility
The verdict is a status region in plain words. The sky and strip are decorative and `aria-hidden`. The slider is a native labelled range input. Verdict colours pass 4.5:1 on the dark panel.

## Remix ideas
- A pixel-art lighthouse whose lamp turns on when the webmaster is asleep.
- A tiny terminal prompt: `mika@port-lantern:~$ uptime`.
- A cat that sits on the windowsill and naps in the sleeping hours.
