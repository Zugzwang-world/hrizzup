# Pink window diary home page
A pink, girly diary home page built from little window boxes: quote banner, icon directory, welcome, featured buttons, poster, updates and button wall.

## What it is
A complete starter home page for a sweet personal diary site. The page opens like a little window with a striped title bar, then a quote banner, a directory box beside a picture banner, a welcome and "who am I?" box and two big featured buttons. Further down sit a retro soda poster, a dated update log with older notes tucked away, a wall of 88x31 neighbour buttons, a link-me box with copyable code and a miscellaneous sticker corner, closed by a striped footer. Everything (the owner Mimi, her site Cherry Locket, the swan, the cat, the soda) is invented.

## Seen on
- [shoujolove.neocities.org](https://shoujolove.neocities.org): borrowed the order of sections and the sweet pink diary mood (window title bar, film-quote banner, icon directory, welcome box, featured buttons, poster, update log, button wall, link-back box, misc corner, footer). All text, art and colours here are our own.

## Anatomy
Root: `.ik-pink-window-diary-column` (the page shell). Sections in order, each with the kit pattern it corresponds to:

| Section | Class | Kit pattern |
|---|---|---|
| Title bar with address and window buttons | `__topbar`, `__controls` | `browser-window-retro` |
| Quote banner with beating heart | `__quote`, `__quote-heart`, `__quote-text` | `quote-block-set` |
| Directory with icon links and offsite list | `__directory`, `__links`, `__links--offsite` | `sidebar-link-boxes` |
| Picture banner (inline SVG) | `__banner`, `__swan`, `__cloud`, `__twinkles` | `photo-frames-set` |
| Welcome and who-am-i box | `__welcome`, `__cat`, `__hello` | `about-me-card` |
| Featured pages | `__featured`, `__big-button`, `__big-button--alt` | `icon-button-nav` |
| Poster | `__poster`, `__ad`, `__bottle` | `retro-ad-poster` |
| Update log | `__updates`, `__log`, `__log--older`, `__toggle` | `changelog-update-log` |
| Sites to visit | `__sites`, `__buttons` | `button-wall-88x31` |
| Link me | `__linkme`, `__my-button`, `__code`, `__copy`, `__copy-status` | `link-back-button-code` |
| Miscellaneous | `__misc`, `__stickers`, `__sign` | `sticker-pack` |
| Footer | `__footer` | `footer-link-bar` |

Every box shares `__win` (the frame) and `__win-title` (its pink title strip). `__body` holds the directory beside `__main`; each `__row` sets two boxes side by side on wider screens.

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | page shell background behind the boxes |
| `--ik-paper` | box and quote background |
| `--ik-ink` | main text and outlines |
| `--ik-rose` | title bar, footer, links and dates |
| `--ik-pink` | box title bars, icon tiles and soft fills |
| `--ik-mint` | secondary buttons and offsite icons |
| `--ik-butter` | poster background and sparkles |
| `--ik-line` | box borders and hard shadows |
| `--ik-font-head` | serif font for titles and the quote |
| `--ik-font-body` | body text font |
| `--ik-font-hand` | handwritten notes font |
| `--ik-radius` | box corner rounding |
| `--ik-speed` | hover transition speed |

Content slots: the site address; the quote and its speaker; the directory and offsite links; the banner picture and caption; the greeting, picture and bio; the two featured buttons; the poster; the update entries, older entries and calendar link; the neighbour buttons; your own button and its code; the stickers, blurb and sign-off; the footer line and links. Labels for the script come from `data-ik-copied-text`, `data-ik-more-label` and `data-ik-less-label` on the root.

## Behaviour
- **Show older notes** reveals the hidden older update entries and swaps its label; it reports `aria-expanded`.
- **Copy code** copies the link-back snippet with the clipboard API, or selects it and tries the older copy command where that is unavailable, then shows a short message for four seconds.
- Nothing is stored and nothing plays sound.
- CSS motion: the quote heart beats slowly, the swan bobs, the sparkles fade in and out, buttons tilt on hover and stickers wiggle on hover. Reduced motion stops all of it and removes the hover tilts.

## Accessibility
All navigation is real links and real buttons with a visible rose focus ring. Each box is a labelled section (the directory is a `nav`), decorative glyphs and stickers are hidden from screen readers, the banner picture has a text label, and the copy result is read out through a polite live region. Text colours meet 4.5:1 on their backgrounds, and the layout drops to one column on narrow screens.

## Remix ideas
- "Make it a midnight version: navy shell, lilac boxes, silver stars instead of hearts, and a moon in the banner."
- "Turn it into a strawberry-milk café theme with gingham title bars, a menu-board poster and cake-slice icons in the directory."
- "Make the window boxes look like an early-2000s chat program, with glossy blue title bars and a buddy-list style directory."
