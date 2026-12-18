# Snap-scroll rooms
A tour that scrolls vertically but snaps from one full-height "room" to the next, with dot navigation and a room counter.

## What it is
A house-tour page in four rooms (kitchen, library, attic studio, garden), each drawn in pure CSS and carrying a short caption card. The scroller uses CSS scroll snapping, so wheels, touch swipes and keyboards all land exactly on a room. A column of dots jumps between rooms and shows where you are.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-snap-scroll-rooms` - root, fixed-height frame with tokens
- `__scroller` - the snapping, focusable scroll area
- `__room` - one room; modifiers `--kitchen`, `--library`, `--attic`, `--garden`
- `__art` and its `<i>` parts - the CSS illustration (window, kettle, shelf, lamp, lights, easel, sun, flowers)
- `__text`, `__name`, `__hint` - the caption card
- `__nav` / `__dot` / `__tip` - dot navigation with hover labels
- `__count` - live "Room x of y" label

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-frame` | frame and outline colour |
| `--ik-ink` | text colour |
| `--ik-card` | caption card and counter colour |
| `--ik-dot` | idle navigation dot |
| `--ik-dot-active` | current dot and focus colour |
| `--ik-hint` | hint line colour |
| `--ik-snap-time` | dot animation time |

Slots: each room's name (in `data-name`), caption and artwork. Add a room by copying an `<article>` and adding a `<button class="ik-snap-scroll-rooms__dot" data-room="n">`.

## Behaviour
`scroll-snap-type: y mandatory` with `scroll-snap-stop: always` makes every swipe land on one room. An `IntersectionObserver` marks the room that is at least 60% visible as current. Dot clicks scroll smoothly (instantly with reduced motion). Left and right arrow keys also hop between rooms. Nothing is stored.

## Accessibility
The scroll area is a labelled region and focusable, so Up, Down, Page Up, Page Down, Home and End all work natively. Dots are real buttons with `aria-current`, and the counter is an `aria-live` region. Hover labels also show on focus. With reduced motion, scrolling jumps and dot changes are instant.

## Remix ideas
- A museum audio-guide with gallery rooms and a "now playing" label.
- A space-station tour, one module per snap, with a tiny blinking console.
- A zine where each snap is a page with its own paper texture and stickers.
