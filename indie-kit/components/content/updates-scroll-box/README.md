# Updates scroll box
A small sidebar box of dated site updates that scrolls by itself, pauses on hover, focus or a button, and loops seamlessly.

## What it is
The little "latest news" window found in the sidebar of old homepages, where the list slowly rolls upward like the credits of a film. This one is a neon box with a pink title bar, cyan date chips and a pause button.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [spotofmummery.com](https://spotofmummery.com/) - Newest Adventures and Updates & Chat! sections.
- [sygnus.org](https://sygnus.org/) - Site Updates section.

## Anatomy
- `.ik-updates-scroll-box` - root; `data-ik-speed` is the seconds per loop
- `__head` - `h2` title and the `__toggle` pause button
- `__window` - the clipped, focusable viewport
- `__list` - the updates; each `li` has a `time` chip and text
- `__foot` - hint line
- Modifiers added by the script: `--auto` (rolling) and `--paused`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-text` | background and text |
| `--ik-accent`, `--ik-accent-2` | links, dividers, date chips, focus |
| `--ik-border` | frame |
| `--ik-head-bg`, `--ik-head-text` | title bar |
| `--ik-window-height` | viewport height |
| `--ik-speed` | seconds per loop |

Slots: edit the list items; speed through `data-ik-speed`.

## Behaviour
The script copies the list once so the loop has no gap, then adds a class that turns on the CSS animation. Hover, keyboard focus inside the box, the pause button and a hidden tab all pause it. With reduced motion nothing rolls: the box is an ordinary scrollable region and the button is hidden. Nothing is stored.

## Accessibility
The viewport is focusable so keyboard users can scroll it. The copied items and their links are hidden from assistive technology and Tab. Pause is a button with `aria-pressed`.

## Remix ideas
- A green-screen terminal "wire" feed with timestamps.
- A paper-strip ticker with a typewriter font that tears off one line at a time.
- A pixel-art space scroller with star dividers between updates.
