# Pixel castle entrance and button-wall home
Warning-first entrance page, then a stacked maximalist castle home with animated pixel icons, link boxes, a dense button wall and a dagger footer.

## What it is
A starter home page for a very decorated, very cute personal site. The first screen is an entrance gate (banner, dotted title, welcome note with a drop cap, thumbnails, an "open the gate" link and a heads-up about heavy graphics); below it is the home itself. Everything is invented: Marzipan Keep belongs to Posy, who sews felt food.

## Seen on
[sweetheartmemory.neocities.org](https://sweetheartmemory.neocities.org) - borrows the entrance page that warns first, the single stacked column of link boxes and the exceptionally dense button wall. Ours is an original rebuild of the structure and mood, with all text and art invented.

## Anatomy
1. `__gate` - entrance page: banner, title, welcome, est. line, six thumbnails, enter link, warning and calm toggle (pattern `splash-enter-page`)
2. `__header` - site name and a row of animated pixel icons (pattern `new:gif-only-decoration-density`, here as CSS animation)
3. `__nav` - stacked link boxes with pixel bullets and "..." prefixes (pattern `sidebar-link-boxes`)
4. `__interests` - lowercase heading framed in symbols, then chips (pattern `decorated-unicode-headings`)
5. `__buttons` - the button wall, built by the script from a list (pattern `button-wall-88x31`)
6. `__signoff` - thank-you line flanked by animated icons (pattern `new:gif-only-decoration-density`)
7. `__footer` - dagger link bar above a pixel divider (pattern `footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface`, `--ik-text` | page, box and text colours |
| `--ik-accent`, `--ik-accent-2` | pink and violet accents |
| `--ik-border` | box borders and shadows |
| `--ik-gold`, `--ik-night` | the entrance page |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-speed` | base time of every wobble |

Slots: every text, the `BUTTONS` list at the top of script.js (label, size a-f, palette 0-6, shine), and the pixel symbols in the hidden `<svg>` defs.

## Behaviour
The script fills the button wall, runs the calm-mode toggle (stored in `localStorage` as `ik:pixel-castle-entrance-home`; starts on when the visitor prefers reduced motion) and makes the enter link scroll smoothly (instantly under reduced motion).

## Accessibility
Skip link, real links and a real button with `aria-pressed`. Pixel art is `aria-hidden` except the entrance thumbnails, which carry labels. Reduced motion and calm mode switch every animation off.

## Remix ideas
- Haunted-library version: dark greens, bat icons and a "no sound, no jump scares" warning.
- Seaside version: shell and boat symbols, sandy palette, a button wall of tide-pool stickers.
- Shrine-only version: drop the entrance, keep the nav boxes and a wall of 31x31 fan buttons.
