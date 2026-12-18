# Marquee (horizontal)
A pure-CSS scrolling ticker in a bevelled bar that holds still on hover or keyboard focus.

## What it is
The old `<marquee>` reborn without the deprecated tag. The message list is written twice and the track slides half its width, so the loop never jumps. Hovering or tabbing into it pauses the scroll so links can be read and clicked. The demo is the panel of an invented garage radio station: big call letters, an on-air lamp, a station-news bar and a now-playing bar that runs the other way, both with an LED dot-matrix overlay.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-marquee-horizontal` - root with tokens
- `__head`, `__call`, `__freq`, `__tag`, `__onair`, `__lamp` - station header with call letters and on-air lamp
- `__label` - small caption above each bar
- `__window` - the clipping viewport (focusable, so keyboard users can pause it); its `::after` draws the LED dot grid; `__window--reverse` scrolls the other way, slower and smaller
- `__track` - the moving strip holding two copies of the list
- `__list` - one copy of the messages; the second copy is `aria-hidden`
- `__hint` - tiny instruction line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-display-font` | call-letters font |
| `--ik-ink` | panel text colour |
| `--ik-lamp` | on-air lamp and frequency colour |
| `--ik-bar-bg` | ticker bar colour |
| `--ik-text` | message colour |
| `--ik-link` | link and bullet colour |
| `--ik-frame-light`, `--ik-frame-mid`, `--ik-frame-dark` | bevelled frame |
| `--ik-speed` | time for one full loop |
| `--ik-gap` | space between messages |
| `--ik-size` | text size |

Slots: the call letters and frequency, the tag line, each bar's list items (keep both copies identical), the bar labels and the hint line. Delete the second `__window` for a single ticker.

## Behaviour
No JavaScript. A CSS animation moves the track from 0 to -50%; the `--reverse` bar plays it backwards at 1.3 times the loop time. `:hover` and `:focus-within` on the window set `animation-play-state: paused`. If the lists are too short to fill the window, add more items.

## Accessibility
The duplicate list is `aria-hidden` and its links are removed from tab order. The window is focusable so keyboard users can pause it. With reduced motion the animation stops, the duplicate is hidden and the bar scrolls by hand.

## Remix ideas
- A pastel kawaii ticker with heart bullets and a candy-stripe frame.
- A terminal green-on-black stock-style crawl with blocky separators.
- Reverse direction and a gothic serif for a "ravens spotted today" notice strip.
