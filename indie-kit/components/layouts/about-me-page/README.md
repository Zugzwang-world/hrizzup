# About me page
A pastel "all about me" page: a drawn portrait, a quick-facts table, likes and dislikes lists, and a "right now" strip.

## What it is
A kawaii personal profile in rounded dotted cards on pink gingham. The portrait is an inline SVG cartoon in a tilted frame. Facts sit in a real table, likes get hearts, dislikes get crosses, and a small card says what the owner is reading, playing and feeling.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-about-me-page` - root and page shell
- `__head`, `__title`, `__nav`
- `__grid` of `__card`s: `__portrait` (`__photo`, `__cap`), `__facts` (table), `__likes`, `__dislikes`, `__now`
- `__foot`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and heading fonts |
| `--ik-ink` | text colour |
| `--ik-pink`, `--ik-pink-soft` | main and soft pink |
| `--ik-mint` | mint accent |
| `--ik-butter` | butter yellow (portrait card, hover) |
| `--ik-card` | card fill |
| `--ik-border` | card border colour |

Slots: name, nav, portrait (swap the SVG for an `<img>`), fact rows, list items, current-activity lines, footer.

## Behaviour
Pure HTML and CSS; nothing moves, nothing is stored. The grid drops from three columns to two at 760px and to one at 520px.

## Accessibility
The facts are a true table with row headers; the portrait has a descriptive label; the current page link is marked with `aria-current`. Dark plum text on pale cards is above 9:1; the small pink headings are decorative large text on very light cards.

## Remix ideas
- A gothic version with black lace borders and blood-red hearts.
- A trading-card layout where the facts table is the stats block.
- A school-ID or library-card format with a barcode and a stamp.
