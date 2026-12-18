# Minimal fan page: text nav, CD and button row
A sparse, soft fan homepage for an imaginary band: a stacked list of text links, a sparkle-emoticon divider, a short intro, a CD that plays a lullaby, a picture, a sticker link and a row of six site buttons.

## What it is
A starter home page for the kind of informal fan site that has almost nothing on it on purpose. Night-blue paper, pink and sky accents, plain words. The band (Hush Orchard), the owner (Nori) and every picture are invented.

## Seen on
[fuchi.neocities.org](https://fuchi.neocities.org) - borrows the extremely economical single column: a stack of plain text links, a sparkle divider, an intro, a CD icon for music with a no-autoplay promise, a sticker link and a row of small buttons. Original text and art.

## Anatomy
1. `__nav` - seven stacked text links in a dashed box, with a moonlit orchard drawn beside them as an inline SVG background (pattern `sidebar-link-boxes`)
2. `__divider` - twinkling stars with a text emoticon (pattern `divider-stars-sparkle`)
3. `__intro` - heading and two short paragraphs (pattern `about-me-card`)
4. `__music` with `__cd` - CD toggle and notice (pattern `bgm-toggle-corner`)
5. `__picture` - illustration (pattern `hero-image`)
6. `__sticker` - sticker link (pattern `sticker-pack`)
7. `__buttons` - six 88x31 buttons (pattern `buttons-88x31-set`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | column background |
| `--ik-surface` | highlight boxes |
| `--ik-text` | text |
| `--ik-accent` | heading, divider |
| `--ik-accent-2` | bullets, focus ring |
| `--ik-link` | link colour |
| `--ik-border` | outlines |
| `--ik-heading-font`, `--ik-font` | font stacks |
| `--ik-spin` | seconds per CD turn |

Slots: link names, intro text, the SVG picture, sticker, button labels.

## Behaviour
Pressing the CD starts a short looping sine-wave lullaby (WebAudio, created on the first press) and spins the disc; pressing again stops it. It also stops when the tab is hidden. Reduced motion stops the sparkle and the spin. Nothing is stored.

## Accessibility
The CD is a real toggle button with `aria-pressed` and a changing label; status text is a polite live region. The nav marks the current page. The buttons are a labelled list of links.

## Remix ideas
- Cream-and-cherry palette for a retro-diner fan page.
- Replace the CD with a cassette that flips sides.
- Turn the button row into a two-line wall with links to friends' sites.

To use a real song, swap the script for an `<audio>` element and call `play()` and `pause()` from the CD button.
