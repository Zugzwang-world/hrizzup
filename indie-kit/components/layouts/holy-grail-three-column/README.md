# Holy grail three column
Header, left nav, centre content, right extras and footer in a classic three-column grid.

## What it is
The "holy grail" of 2000s layout puzzles, solved with CSS grid: fixed side columns, a fluid centre, and a footer that stays at the bottom. Under 720px it becomes one column with the main content first, then nav, then extras.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [lupinus.neocities.org](https://lupinus.neocities.org/) - Centre content with left sidebar of resources and neighbour buttons and right sidebar of magazine and OC pages.

## Anatomy
- `.ik-holy-grail-three-column` - root grid and token holder
- `__header` with `__title`, `__sub`
- `__nav` - left channels list
- `__main` with `__feed` - the centre
- `__extras` with `__clock`, `__bars`, `__small` - right column
- `__footer`
- `__h` - the `//` headings used everywhere

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-bg`, `--ik-ink` | page and text colours |
| `--ik-glow`, `--ik-amber` | green and amber accents |
| `--ik-panel`, `--ik-line` | side panels and dividers |
| `--ik-side-width` | both side columns |

Slots: titles, nav, centre text, extras widgets, footer.

## Behaviour
A grid with named areas does the layout. `script.js` fills `[data-ik-clock]` with UTC time each second and pauses while the tab is hidden. Nothing is stored. With reduced motion the clock drops the seconds and updates only every 20 seconds.

## Accessibility
Real landmarks; the clock is plain text, not announced; high contrast green and amber on near-black; visible focus ring on nav links.

## Remix ideas
- Paper-and-ink newspaper look with serif type and column rules.
- A pastel pixel-art "room" where each column is a wall poster.
- Left and right columns collapsible into slide-in drawers.
