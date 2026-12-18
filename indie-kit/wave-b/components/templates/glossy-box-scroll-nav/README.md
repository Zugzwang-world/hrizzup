# Glossy sky home page with a scrolling nav bar
A 2000s glossy home page: header band, sideways-scrolling bubble nav and one big box of updates, song, to-do, blog, shrines, buttons and webrings.

## What it is
A complete starter home page in the glassy, sky-blue look of mid-2000s desktops. A glossy header band and a strip of bubble buttons sit on top of one big framed box that holds everything else as small glass panels. The page bar scrolls sideways with arrow buttons once there are more pages than fit, so a site can keep growing without the nav breaking. All names, text and art are invented: the owner Tamsin, the Bubbleglass Hideout, the band and every shrine.

## Seen on
- [00s.neocities.org](https://00s.neocities.org): borrowed the structure (one main home-page box under a nav bar that scrolls sideways as pages pile up, a featured song, a long update log, shrines, site buttons, webrings and a to-do list) and the work-in-progress fan-site mood. Only the site's update-log text could be read, so the look is our own 2000s-glossy take.

## Anatomy
Root `.ik-glossy-box-scroll-nav` is the page shell; each section is a swappable BEM part.

| Order | Section | Class | Kit pattern |
|---|---|---|---|
| 1 | Header band with orb logo, title and tagline | `__header`, `__orb`, `__title`, `__tagline` | `navbar-button-row` (header half) |
| 2 | Scrolling page bar with arrow buttons | `__nav`, `__nav-arrow`, `__nav-list`, `__pill` | `navbar-button-row` |
| 3 | The main box holding every panel | `__box`, `__panel`, `__heading` | `centered-container-box` |
| 4 | Welcome with CSS avatar and status line | `__welcome`, `__avatar`, `__status` | `centered-container-box` |
| 5 | Song of the week screen with play button | `__player`, `__screen`, `__eq`, `__play` | `video-embed-facade` |
| 6 | Updates log, scrollable | `__updates`, `__log`, `__date` | `changelog-update-log` |
| 7 | To-do list | `__todo`, `__todo-check`, `__todo-count` | `todo-list` |
| 8 | Blog posts and tag counts | `__blog`, `__posts`, `__tags`, `__count` | `blog-post-list` |
| 9 | Shrine links | `__shrines`, `__shrine`, `__shrine-icon` | `shrine-page` |
| 10 | Site buttons, 88x31 in CSS | `__buttons`, `__wall`, `__b88`, `__b88--me` | `button-wall-88x31` |
| 11 | Webrings with a random-member picker | `__webring`, `__ring`, `__ring-random`, `__ring-out` | `webring-nav-bar` |
| 12 | Guestbook peek | `__guestbook`, `__entry` | `guestbook-classic` |
| 13 | Footer with index button | `__footer` | `navbar-button-row` |

## Customise
| Token | What it sets |
|---|---|
| `--ik-font` | body text font |
| `--ik-title-font` | title, heading and webring-name font |
| `--ik-ink` | main text colour |
| `--ik-ink-soft` | secondary text colour |
| `--ik-panel` | panel face and light text on dark bands |
| `--ik-glass-top` | light end of the glossy gradients |
| `--ik-glass-bottom` | dark end of the glossy gradients |
| `--ik-deep` | frame, heading bands and current-page pill |
| `--ik-accent` | links, date pills and header gradient |
| `--ik-pop` | focus rings, counts and hover highlights |
| `--ik-line` | thin panel borders |
| `--ik-screen` | night colour of the song screen |
| `--ik-radius` | corner rounding of the frame and panels |
| `--ik-speed` | equaliser and hover timing |

Content slots: site name and tagline; page links; welcome text and status; song title and `data-ik-tune` (note frequencies in Hz, space-separated); update entries; to-do items (each checkbox needs a unique `value`); blog posts and tag counts; shrine links; 88x31 buttons; ring names and `data-ik-ring-members` (names separated by `|`); guestbook entries; footer small print. Panels can be removed or reordered freely: the box grid fills in by itself.

## Behaviour
- The page bar is a horizontal scroller; the arrow buttons scroll it by most of its width and dim (`aria-disabled`) at either end.
- The play button synthesizes a short triangle-wave tune with WebAudio, only after a click, plays it three times and stops; pressing again stops it early. The equaliser bars bounce while it plays.
- To-do ticks are saved in `localStorage` under `ik:glossy-box-scroll-nav:todo` (inside try/catch); the count line updates.
- "random member" picks a name from `data-ik-ring-members`, never the same one twice in a row.
- Reduced motion: no smooth scrolling, no hover lift, and the equaliser holds still.

## Accessibility
All controls are real links, buttons and checkboxes with a pink focus ring. The arrow buttons have labels, the play button is a toggle with `aria-pressed` and a changing label, the update log is focusable so it can be scrolled from the keyboard, and the to-do count and webring pick are polite live regions. Decorative art is hidden from screen readers. Text meets 4.5:1 contrast.

## Remix ideas
- "Make it a sunset version: peach and coral glass, a purple deep frame and a gold pop colour."
- "Turn it into a frosted winter theme with a snowflake orb and an icy pale-blue panel."
- "Make it look like a 2000s media player skin: dark chrome frame, lime accent and a bigger song screen at the top."
