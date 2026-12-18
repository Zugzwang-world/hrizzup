# Marquee (horizontal)
A pure-CSS scrolling ticker in a bevelled bar that holds still on hover or keyboard focus.

## What it is
The old `<marquee>` reborn without the deprecated tag. The message list is written twice and the track slides half its width, so the loop never jumps. Hovering or tabbing into it pauses the scroll so links can be read and clicked.

## Seen on
Common indie-web pattern.

## Anatomy
- `.ik-marquee-horizontal` - root with tokens
- `__tag` - small caption above the bar
- `__window` - the clipping viewport (focusable, so keyboard users can pause it)
- `__track` - the moving strip holding two copies of the list
- `__list` - one copy of the messages; the second copy is `aria-hidden`
- `__hint` - tiny instruction line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bar-bg` | ticker bar colour |
| `--ik-text` | message colour |
| `--ik-link` | link and bullet colour |
| `--ik-frame-light`, `--ik-frame-mid`, `--ik-frame-dark` | bevelled frame |
| `--ik-speed` | time for one full loop |
| `--ik-gap` | space between messages |
| `--ik-size` | text size |

Slots: the list items (keep both copies identical), the tag and hint lines.

## Behaviour
No JavaScript. A CSS animation moves the track from 0 to -50%. `:hover` and `:focus-within` on the window set `animation-play-state: paused`. If the lists are too short to fill the window, add more items.

## Accessibility
The duplicate list is `aria-hidden` and its links are removed from tab order. The window is focusable so keyboard users can pause it. With reduced motion the animation stops, the duplicate is hidden and the bar scrolls by hand.

## Remix ideas
- A pastel kawaii ticker with heart bullets and a candy-stripe frame.
- A terminal green-on-black stock-style crawl with blocky separators.
- Reverse direction and a gothic serif for a "ravens spotted today" notice strip.
