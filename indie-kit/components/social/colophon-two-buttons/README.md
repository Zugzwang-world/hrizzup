# Colophon: two buttons
Two big animated 88x31 buttons, one "made with a static generator" and one "made by a human", on a colophon card.

## What it is
A footer colophon for a personal site that is proud of both halves of how it exists. The machine button has a turning gear and a progress bar that fills over and over; the human button has a beating heart and a hand-drawn squiggle. Each sits on a small card with a caption and copyable button code. The generator card can run a pretend build into a log; the human card counts typos you "find".

## Seen on
[localghost.dev](https://localghost.dev/) shows a made-with-a-static-generator animated button next to a made-by-a-human button. This is an original rebuild of the idea, with our own art, names and copy.

## Anatomy
- `.ik-colophon-two-buttons` - root and tokens
- `__title`, `__row`, `__card` - heading, grid and one figure per button
- `__btn` with `--gen` or `--human` - the 88x31 button link; `__gear`, `__heart`, `__squiggle`, `__bar`, `__tiny`, `__big` are its parts
- `__cap`, `__go`, `__log`, `__typos`, `__oops`, `__code` - caption, action button, build log, typo counter and the code snippet

## Customise
| Token | Controls |
|---|---|
| `--ik-scale` | size of the buttons (everything inside is in em; 1 is a true 88x31) |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-gen-bg`, `--ik-gen-fg` | the generator button and log |
| `--ik-human-bg`, `--ik-human-fg` | the human button |
| `--ik-accent` | heart, highlights, focus rings |
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-speed` | build bar loop (1s to 6s) |

Slots: the generator name, the wording on each button, the captions, `data-ik-typos` and the `STEPS` list in script.js.

## Behaviour
"run a build" prints the steps into the log one by one. "make a typo" adds one to the typo count, shows a crossed-out misspelling and remembers the total in `localStorage` under `ik:colophon-two-buttons`. With reduced motion the gear, heart and bar stop and the log prints at once.

## Accessibility
Each button is a link with a full text `aria-label`. The log and typo line are polite live regions, and the log can be scrolled with the keyboard. Nothing flashes.

## Remix ideas
- A paper-tape version where the generator button is a punch-card strip and the human one a thumbprint.
- Pixel 8-bit buttons at `--ik-scale: 1` in a tight footer row.
- A third "made with too much tea" button that steams.
