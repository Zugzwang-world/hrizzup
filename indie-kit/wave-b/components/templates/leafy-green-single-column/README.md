# Leafy green single-column home page
A cheerful, plant-mad home page in one stacked column: two-part menu, notice, welcome with random-page button, updates, posts, sticker tin, footer.

## What it is
A complete starter home page for a small personal site that reads like a well-kept window box: everything stacked in one tidy column that works on a phone first, with dashed leaf-green rules, hard little shadows and a highlighter-lime stripe under each heading. The owner, Juni, keeps a garden of half-finished projects, a snail ledger and very strong opinions about benches. Swap the words and it is yours.

## Seen on
- [kalechips.neocities.org](https://kalechips.neocities.org) - borrowed the shape and the mood: a single phone-friendly column with a skip link, a two-group menu, a notice, a jokey welcome with a random-page link, a dated update log, a list of recent posts, a badge corner and a small-print footer with jump-back links. All names, words and art here are new.

## Anatomy
Sections in order, each with the kit pattern it stands for:

1. `.ik-leafy-green-single-column__skip` - skip-to-content link, hidden until focused (`skip-link`)
2. `__header` with `__title`, `__logo`, `__tagline` and `__nav` (two `__nav-group` lists of `__nav-link`, the current page marked with `aria-current`) - `navbar-button-row`
3. `__content` - the stacked column that the skip link jumps to
4. `__notice` - lime banner with a thick left edge (`notice-warning-boxes`)
5. `__welcome` with `__mascot`, `__h1`, `__random` button, `__random-out` line and `__phone-note` (`about-me-card`, `random-page-button`, `notice-warning-boxes`)
6. `__updates` with `__log`, hidden `__older` entries and the `__more` toggle (`changelog-update-log`)
7. `__posts` with `__post-list` and `__feeds` (`blog-post-list`)
8. `__stickers` with `__badges` (`__badge--flags`, `--fits`, `--warn`, `--hand`) and `__friends` pixel critters (`button-wall-88x31`)
9. `__footer` with `__pal`, `__stamp`, `__footer-links` and `__jumps` (`footer-link-bar`, `last-updated-stamp`, `back-to-top-button`)

Every section is self-contained, so you can delete or reorder them freely.

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box and button-face background |
| `--ik-ink` | text, outlines and hard shadows |
| `--ik-leaf` | accent green for links, buttons and leaf bullets |
| `--ik-lime` | highlighter behind headings, the notice and hovers |
| `--ik-clay` | the mascot's flowerpot |
| `--ik-font-head` | titles, menu and buttons |
| `--ik-font-body` | body text |
| `--ik-font-mono` | dates |
| `--ik-width` | widest the column gets |
| `--ik-radius` | corner rounding |
| `--ik-speed` | hover and skip-link speed |

Slots: site name, logo and tagline; the two menu groups; the notice line; the welcome heading and intro; the random-page list in `data-ik-pages` on the root (entries separated by `|`); the phone note; the update entries (newest first, extras go in `__older`); the five post links; the badges and pixel friends; the footer lines and links.

## Behaviour
- **Take me somewhere random** picks an entry from `data-ik-pages` (never the same one twice in a row) and writes it in the line beside the button. On a real site, turn each entry into a URL and set `location.href` instead.
- **Show older updates** reveals the hidden `__older` list and flips `aria-expanded`.
- **Back to top / Back to menu** scroll to the top or the menu and move keyboard focus there; the scroll is instant under reduced motion.
- Nothing is stored, nothing makes sound.
- The mascot sways gently in its pot; reduced motion stops it and removes the hover nudges.

## Accessibility
The skip link is the first thing a keyboard reaches and slides into view on focus. All controls are real links and buttons with a dashed focus ring. The random result sits in a polite live region. Headings are labelled sections, dates are `<time>` elements, decorative art is hidden from screen readers and each pixel friend has a short label. Text contrast is at least 4.5:1 in the default palette.

## Remix ideas
- "Make it an autumn version: rust and mustard tokens, the mascot's leaf turned orange, and the notice saying the site is hibernating."
- "Turn it into a night-garden dark mode: near-black background, glow-worm lime accents and a moon instead of the sun badge."
- "Change the sticker tin into a seed-packet wall: each badge a little paper packet with a hand-drawn veg and a planting date."
