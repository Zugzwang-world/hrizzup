# Pastel plush centred-box home page
A pastel artist's cosy home page in one stitched box on gingham: cloud banner, pill nav, lamb greeter, about, status, updates, plush shelf, rules.

## What it is
A complete starter home page for someone who draws soft, cute things and wants their site to feel like a cushion-filled play corner. Everything sits in one centred cream box with a dashed "stitched" edge, floating on a pink gingham page. The invented owner, tuftie, and their lamb mascot Woolbean are placeholders to replace with your own.

## Seen on
- [strawbunimilk.neocities.org](https://strawbunimilk.neocities.org): borrowed the cosy play-space mood and the order of a chatty welcome, a short about note on making comforting pastel art, and a footer that asks visitors not to take the art and says it looks best on a big screen. All names, text and drawings here are new.

## Anatomy
Root `.ik-pastel-plush-centered-box` (page with gingham), then `__box` (the stitched centre box). Sections in order:

| # | Section | Class | Kit pattern |
|---|---|---|---|
| 1 | Cloud banner with site name | `__banner` (`__kicker`, `__title`, `__tagline`) | cloud-header |
| 2 | Pill navigation | `__nav` (`__nav-list`, `__pill`) | buttons-sticker-pill-set |
| 3 | Welcome with mascot and speech bubble | `__greeting` (`__hello`, `__host`, `__mascot`, `__lamb`, `__bubble`, `__count`) | decorated-unicode-headings, webmaster-says-box |
| 4 | About the artist | `__about` (`__facts`) | about-me-card |
| 5 | Right-now status | `__status` (`__status-list`) | status-mood-widget |
| 6 | Little updates | `__updates` (`__log`) | updates-scroll-box |
| 7 | Plush shelf | `__shelf` (`__plushies`, `__plush`, `__note`) | collection-shelf |
| 8 | House rules | `__rules` | rules-terms-box |
| 9 | Footer with badges | `__footer` (`__badges`, `__badge`, `__badge--mint`, `__badge--lilac`) | footer-link-bar, badge-best-viewed |

Rows: `__row` holds sections 3 and 4 side by side; `__row--three` holds 5, 6 and 7. Both wrap to one column on narrow screens.

## Customise
| Token | What it sets |
|---|---|
| `--ik-paper` | main box, bubbles and wool colour |
| `--ik-pink` | page gingham, greeting box and first pill colour |
| `--ik-pink-deep` | borders, stitching, ears and blush |
| `--ik-mint` | updates box, scarf and second pill colour |
| `--ik-sky` | banner top, status box and cloud pup |
| `--ik-lilac` | banner bottom, shelf box and third pill colour |
| `--ik-ink` | main text, eyes and focus ring |
| `--ik-ink-soft` | secondary text, shelf plank and plush outlines |
| `--ik-font-head` | rounded handwritten font for titles, pills and badges |
| `--ik-font-body` | body text font |
| `--ik-radius` | box corner rounding |
| `--ik-speed` | hover lift speed |

Content slots: banner kicker, site name and tagline; nav links; welcome heading, speech bubble text and counter line; about paragraphs and fact chips; right-now list; dated update entries; the four plushies (each note lives in `data-ik-note`); house rules; copyright line and badges. Set `data-ik-storage` on the root to give each copy its own squish count.

## Behaviour
- Clicking Woolbean adds one to the squish counter, plays a short squash-and-stretch, and saves the count in `localStorage` under `ik:pastel-plush-centered-box:<storage>:squishes` (wrapped in try/catch, so blocked storage just counts for the visit).
- Clicking a plush marks it pressed and shows its note under the shelf.
- The mascot floats gently up and down with CSS. With reduced motion the float and squish stop; the counter still works.

## Accessibility
Every control is a real `<a>` or `<button>` with a visible focus ring. The mascot and plushies have hidden text names; the drawings are hidden from screen readers. The squish count and plush notes sit in polite live regions. The update log scrolls and can be focused with the keyboard. Text colours are dark plum on pale pastels, above 4.5:1.

## Remix ideas
- "Make it a midnight version: navy gingham, lavender box, glowing star plushies and a sleepy moon mascot."
- "Swap the lamb for a fluffy frog greeter and turn the plush shelf into a pond of lily-pad buttons."
- "Turn it into a bakery-themed artist page: cream-and-butter gingham, a cupcake mascot and a pastry case instead of the shelf."
