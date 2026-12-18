# Visitor stats box
A glossy Y2K stats panel with visitors online now, total visits, today, record and the date the site opened.

## What it is
The sidebar box that proudly lists how popular a site is. Numbers sit in little black LCD windows under a shiny aqua title bar.

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [freckleskies.neocities.org](https://freckleskies.neocities.org/home) - A 'hosted around ??? visitors' line plus a last-update field that fall back to placeholders when scripts fail.
- [hellokittyminigun.neocities.org](https://hellokittyminigun.neocities.org/) - A 'Site Views' label for a counter, with no value visible in the capture.
- [sakuradreams.neocities.org](https://sakuradreams.neocities.org/) - Live visitors-online image counter.

## Anatomy
- `.ik-visitor-stats-box` - root `<aside>`, tokens and `data-ik-*` settings
- `__head` and `__ping` - title bar and its pulsing status dot
- `__grid` (a `<dl>`) with `__row` pairs; `__online`, `__total`, `__today`, `__best`, `__since` are the value cells
- `__row--hot` - the highlighted "online now" row
- `__note` - the small joke underneath

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-num-font` | label and number fonts |
| `--ik-head-top`, `--ik-head-bottom` | the gloss on the title bar |
| `--ik-body`, `--ik-row-line`, `--ik-text` | panel colours |
| `--ik-hot` | online-now label |
| `--ik-num-bg`, `--ik-num-text` | number windows |
| `--ik-border` | outline |

Slots: title, `data-ik-total`, `data-ik-online`, `data-ik-since`, the footnote.

## Behaviour
On load the total and today's count go up by one for this browser and are saved in `localStorage` under `ik:visitor-stats-box` (today resets at midnight). Every four seconds, while the tab is visible, "online now" may drift by one and the record updates. A real site would read these from a server. Reduced motion stops the dot pulsing.

## Accessibility
A definition list, so each label is paired with its value. Values change silently (no live region) to avoid noise. Light-green numbers on near-black pass 4.5:1.

## Remix ideas
- Dot-matrix receipt printout with dashed rules.
- A pixel-art cafe chalkboard that says "customers today".
- Tiny neon cyber terminal with a graph of the week.
