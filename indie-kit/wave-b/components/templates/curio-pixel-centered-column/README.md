# Curio cabinet pixel home page (centred column)
A pixel artist's curio-cabinet home page: crest title, section link row, updates, record pick, reading strip, projects, link-me code and drawers.

## What it is
A complete home page for a small pixel-art collection site, set in one centred column of parchment boxes on a dark plum night. It opens with a pixel crest and an italic serif title, a single row of section links, then an updates box beside a featured record pick (pixel-art cover, star rating, short review), a currently-reading strip, a two-column list of side projects, a "link me?" box with an 88x31 button and copyable code, a drawer cabinet of follies, and a small footer. All names, art and text are invented: "The Pocket Reliquary", kept by Wren.

## Seen on
- [dollarchive.neocities.org](https://dollarchive.neocities.org) - borrowed the structure (title, one link row, stacked boxes from updates to footer) and the crafty curio-fairytale mood of a pixel artist's collection site.

## Anatomy
Root: `.ik-curio-pixel-centered-column` (the whole page shell). Sections in order:

1. `__header` (`__crest`, `__title`, `__tagline`) - pattern `pixel-bitmap-heading`
2. `__nav` - pattern `navbar-button-row`
3. `__grid` holding `__updates` (with `__tip` notes) - pattern `notice-warning-boxes`
4. `__featured` (`__record`, `__cover`, `__stars`) - pattern `review-card-stars`
5. `__reading` (`__label`) - pattern `currently-widget`
6. `__projects` (`__list`) - pattern `link-directory-categorized`
7. `__linkme` (`__linkrow`, `__button88`, `__code`, `__copy`, `__status`) - pattern `link-back-button-code`
8. `__follies` (`__drawers`, `__drawer`) - pattern `collection-shelf`
9. `__footer` - pattern `footer-link-bar`

Shared: `__heading` for every box title; `__px-gold`, `__px-wine`, `__px-paper`, `__px-night`, `__px-moss` colour the SVG pixels from the tokens.

## Customise
| Token | What it sets |
|---|---|
| `--ik-night` | page shell and dark pixel background |
| `--ik-paper` | parchment box colour and light text |
| `--ik-ink` | outlines, labels and body text |
| `--ik-muted` | secondary notes and descriptions |
| `--ik-wine` | headings, links, buttons and box shadows |
| `--ik-gold` | frame, dotted rules and pixel highlights |
| `--ik-moss` | list bullets, tip rule and status text |
| `--ik-font-head` | italic serif for titles and headings |
| `--ik-font-body` | body text font |
| `--ik-font-mono` | nav, labels and code font |
| `--ik-border-w` | frame and box border width |
| `--ik-speed` | hover and drawer speed |

Content slots: site name, tagline and crest pixels; nav links; update text and tips; record title, artist, cover pixels, rating and review; current book; project names and notes; button text and its HTML code; follies drawer labels and captions; footer links and date. `data-ik-copied-text` and `data-ik-failed-text` on the root set the copy messages.

## Behaviour
The script wires the "Copy the code" button: it copies the textarea's snippet with the clipboard API, falls back to selecting the text, and reports the result in a status line that clears after four seconds. It stores nothing. The drawers are native `<details>` and need no script. Under reduced motion the crest stops bobbing, drawers open without sliding and hover transitions are removed.

## Accessibility
Every control is a real link, button, textarea or summary with a dashed gold focus ring. The copy result is announced through a polite `role="status"` region, the cover art has a text label, the star rating reads as "Rated 4 out of 5", and decorative pixels are hidden from screen readers. Text pairs (ink or wine on parchment, parchment on plum) stay above 4.5:1.

## Remix ideas
- "Make it a seaside version: sea-glass greens instead of wine, a pixel shell crest and drawers full of beach finds."
- "Turn it into a haunted dollhouse page: black paper, candle-yellow gold, and drawers that rattle on hover."
- "Swap the record pick for a 'figurine of the month' with a bigger pixel portrait and a tiny stats table."
