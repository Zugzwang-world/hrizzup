# Tab-away title
When a visitor switches to another tab, the page title (and a mock tab) starts calling them back; it greets them when they return.

## What it is
A small personality trick for personal sites. The browser tab's title cycles through friendly nudges while the page is hidden, then says "welcome back!" for a couple of seconds and returns to normal. The demo draws a mock browser strip so you can see the change without leaving the tab, and has a button to simulate wandering off.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-tab-away-title` - root; reads `data-ik-away` (messages split with `|`), `data-ik-back` and `data-ik-every` (milliseconds between messages)
- `__browser`, `__strip`, `__tab`, `__fav`, `__label` - the pretend browser tabs; `__label` mirrors the real title
- `__bar`, `__url` - the pretend address bar
- `__page`, `__heading`, `__state`, `__now` - demo page and a live readout
- `__sim` - button that simulates leaving and coming back
- `__side`, `__cup` (`__steam`, `__mug`, `__tea`, `__saucer`), `__caption`, `__sub`, `__list` - a CSS teacup whose steam stops and tea goes grey while you are away, plus the list of nudges

The real work is only `document.title`; the mock parts are demo-only.

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-chrome-top`, `--ik-chrome-bottom` | browser frame gradient |
| `--ik-tab-active`, `--ik-tab-idle` | active and background tab colours |
| `--ik-ink` | text colour |
| `--ik-accent` | heading, favicon and button colour |
| `--ik-away` | colour while the visitor is away |
| `--ik-page` | page background |
| `--ik-tea`, `--ik-tea-cold` | tea colour, warm and gone cold |
| `--ik-blink-time` | length of the mock tab's soft pulse and the tea cooling |

Slots: the away messages, the welcome-back message, the interval, the cup caption and the visible nudge list (keep it in step with `data-ik-away`).

## Behaviour
It listens for `visibilitychange`. Hidden: the title rotates through the messages every `data-ik-every` ms. Visible again: the title shows the welcome message for about two seconds, then returns to the page's original title. Nothing is stored. While away, the root has `is-away`: the cup's steam stops and the tea fades to a cold grey. With reduced motion the rotation is three times slower, the pulse and steam animation stop (steam stays still) and the tea changes colour at once.

## Accessibility
Screen readers announce title changes only on page load, so this adds no noise. The demo's state line is a polite status region. The simulation button is a real toggle with `aria-pressed`. Nothing here animates faster than once a second.

## Remix ideas
- A gloomy gothic version where the title wilts: "the candle is guttering...".
- A pet-shop page where a hamster name keeps asking where you went.
- A terminal-style title that types "session idle..." with a growing counter.
