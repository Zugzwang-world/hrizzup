# Lamplit desk splash (entry page)
An entrance page whose door is a cosy pixel drawing of a desk at night: click the scene to come in, with lamp, rain and clock details.

## What it is
A complete front page for a small personal site that greets visitors with one thing: an
animated, hand-built drawing of a desk late at night (rain on the window, a sleeping cat,
a humming lamp, a blinking cursor, a steaming mug). The whole drawing is the link inside.
Around it sit a hand-lettered sign, a plain "come in" link, two room controls, a tiny
status line and a credit for the art. The demo belongs to an invented site, "the night desk".

## Seen on
- [bedr00mz.neocities.org](https://bedr00mz.neocities.org): a front page that is only an animated drawing of a personal desk you click to enter, with the artist credited on the art. Everything here (name, drawing, words) is our own.

## Anatomy
Root: `.ik-lamplit-desk-splash-entry`, the whole page shell. Sections in order:

1. `__sign` (`__name`, `__tagline`): site name and one-line welcome. Pattern: `splash-enter-page`.
2. `__scene`: an `<a>` wrapping an inline SVG drawing (`__wall`, `__frame`, `__sky`, `__rain`, `__clock`, `__hand--hour`, `__hand--minute`, `__cork`, `__note`, `__glow`, `__desk`, `__book`, `__cat`, `__tail`, `__zzz`, `__case`, `__screen`, `__cursor`, `__steam`, `__mug`, `__lampbody`, `__bulb`, `__leaf`, `__pot`, `__dim`). Pattern: `splash-enter-page`.
3. `__enter` (`__door`, `__hint`): a text link that goes to the same place, plus a keyboard hint. Pattern: `splash-enter-page`.
4. `__controls` (`__btn`): lamp on/off and rain sounds on/off. Template extra.
5. `__status` (`__time`, `__tidied`): the visitor's local time and little room notes. Template extra.
6. `__credit`: the artwork credit and a polite please-ask line. Pattern: `art-credit-caption`.

## Customise
| Token | What it sets |
|---|---|
| `--ik-wall` | bedroom wall and button fill |
| `--ik-night` | page background, window sky, cat |
| `--ik-wood` | desk, frames and picture border |
| `--ik-lamp` | lamp light, site name, enter link |
| `--ik-screen` | monitor text, plant tint, status values |
| `--ik-paper` | notes, moon, monitor case |
| `--ik-accent` | mug, books, pins and button shadow |
| `--ik-ink` | main text colour |
| `--ik-muted` | secondary text, rain and zzz |
| `--ik-font` | body and button font stack |
| `--ik-font-hand` | hand-lettered site name and enter link |
| `--ik-speed` | base speed every animation scales from |

Slots: site name and tagline; the drawing (swap or add SVG shapes; every shape takes its colour from the tokens); the two `href="#"` links (point both at your real home page); button labels; status notes; `data-ik-tidied` (the "last tidied" date); `data-ik-lamp` (`on` or `off` at first visit); the credit line.

## Behaviour
- The lamp button switches the room dark or lit and remembers the choice in `localStorage` (`ik:lamplit-desk-splash-entry:lamp`, inside try/catch).
- The rain button synthesizes soft rain with WebAudio (looped filtered noise, faded in and out); nothing plays until it is clicked.
- The wall clock's hands and the status time follow the visitor's own clock, updated every 30 seconds and paused while the tab is hidden.
- CSS animations: falling rain, a slow lamp hum, a swishing tail, drifting zzz, steam and a once-a-second cursor blink. Reduced motion stops all of them and the hover lift.

## Accessibility
The drawing is decorative inside a link labelled "Enter the night desk", and a second plain text link offers the same way in. Buttons are real buttons with `aria-pressed` and a dashed focus ring; the status line is polite live text. Text is light on the dark night colour, well above 4.5:1. Nothing flashes more than once a second.

## Remix ideas
- "Make it a sunny morning desk: pale yellow wall, open window with clouds, the lamp off by default and a toast plate instead of a mug."
- "Turn the scene into a messy art studio: easel instead of a monitor, paint pots on the desk, a radio button that plays synthesized lo-fi chords."
- "Recolour it as a spooky attic: grey-green wall, candle instead of the lamp, a bat on the corkboard and thunder flashes no faster than once every few seconds."
