# Pastel kawaii graphics updates log
A sweet fan-graphics hub with counters, a link-back button, a webring and a long updates list.

## What it is
A starter home page for someone who draws icons, cursors or stickers and wants a candy-coloured front door. The updates list is the heart: dated, newest first, with older entries tucked behind a button and links into the rest of the site.

## Seen on
- [sakuradreams.neocities.org](https://sakuradreams.neocities.org) - borrows its structure and mood: a decorative title, six-link nav, Welcome, Button and a long updates log with counters and webring notes. Ours is an original rebuild with an invented owner and art.

## Anatomy
1. `__title` - decorative heading and tagline
2. `__nav` - six pill links (`navbar-button-row`)
3. `__welcome` - greeting with a drawn scene
4. `__counter` - total visits (`hit-counter-led`)
5. `__online` - visitors online (`visitor-stats-box`)
6. `__button` - 88x31 button and copyable code (`link-back-button-code`)
7. `__ring` - webring box, clubs and guestbook link (`webring-badge-widget`, `guestbook-classic`)
8. `__updates` - dated log (`changelog-update-log`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-pink`, `--ik-lilac` | page wash colours |
| `--ik-surface` | card background |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | pink and blue accents |
| `--ik-mint` | button colour |
| `--ik-border` | dashed borders |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: title, tagline, update lines and dates, ring members, `data-ik-start` for the counter's first number.

## Behaviour
The total counts one visit per browser session and is kept in `localStorage` (`ik:pastel-kawaii-graphics-updates-log:total`); a real site would ask a server. Visitors online is a gentle pretend wobble between 1 and 5, off under reduced motion. Copy selects and copies the code. The ring buttons cycle member names. Older updates toggle open.

## Accessibility
The LED digits are hidden from screen readers and the number is given as text; lists stay in reading order; focus rings are visible. Sparkles stop under reduced motion.

## Remix ideas
- A mint-and-cream "matcha" version with leaf icons.
- Replace the scene with a looping pixel-pet walk across the title.
- Make the updates list filterable by month.
