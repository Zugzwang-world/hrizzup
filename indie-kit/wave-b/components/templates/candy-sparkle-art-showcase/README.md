# Candy-sparkle art showcase home page
An artist's sugary home page: sticker logo, a row of pill links with a locked teaser, one big featured drawing with a series picker, and candy boxes.

## What it is
A complete starter home page for someone whose site is mostly their art. A candy-sticker logo sits over a sprinkle-dotted background, a single row of pill-shaped links runs across the top (one of them a dashed `[LOCKED]` teaser that jiggles and answers back), and the newest drawing takes centre stage in a thick candy frame with twinkling stars. Numbered buttons under the frame flip between the last few pieces of the series. Below that, four candy-striped boxes hold a hello, quick settings (sparkles and a midnight mode, saved on the device), a short update log and a guestbook nudge with a sprinkle counter. The character Pomme, the town of Cometville and every line of text are invented, and the art is inline SVG.

## Seen on
- [sugarstarluxe.neocities.org](https://sugarstarluxe.neocities.org): a row of text links with one bracketed locked entry, then one large numbered and dated drawing of the owner's character as the whole welcome. Ours is an original rebuild of that structure; the boxes below the art are our own additions for a fuller starter page.

## Anatomy
Root `.ik-candy-sparkle-art-showcase` (a flex column; modifiers `--night` and `--no-sparkle`). Sections in order:
1. `__header` (`__logo`, `__tagline`): page header with the site name.
2. `__nav` (`__nav-list`, `__nav-link`, `__locked`, `__padlock`, `__locked-msg`): kit pattern `navbar-button-row`.
3. `__feature` (`__frame`, `__twinkle`, `__art`, `__caption`, `__piece-title`, `__piece-note`, `__series`, `__thumb`, `__step`): kit pattern `art-gallery-wall`, here as one featured piece with a series picker.
4. `__lower`: a grid holding the four boxes below.
5. `__hello` (`__heading`, `__hand`): a short about note (kit pattern `about-me-card`).
6. `__settings` (`__toggle`): kit pattern `site-settings-panel`.
7. `__updates` (`__log`): kit pattern `changelog-update-log`.
8. `__guestbook` (`__sprinkle`, `__count`): guestbook call to action.
9. `__footer`: small print.

## Customise
| Token | What it sets |
|---|---|
| `--ik-candy` | pink fills, box shadows and dotted rules |
| `--ik-candy-deep` | headings, borders, active link and focus ring |
| `--ik-paper` | light fills in the artwork and the logo outline |
| `--ik-ink` | artwork outlines and text on yellow buttons |
| `--ik-lemon` | stars, step buttons and the sprinkle button |
| `--ik-mint` | sprinkles, dress and stripe colour |
| `--ik-sky` | daytime artwork sky |
| `--ik-backdrop` | page background under the sprinkle tile |
| `--ik-box` | box and link background (swapped in midnight mode) |
| `--ik-text` | body text colour (swapped in midnight mode) |
| `--ik-font-head` | display font for logo, headings and piece titles |
| `--ik-font-body` | body text font |
| `--ik-font-hand` | handwritten notes font |
| `--ik-speed` | twinkle animation speed |

Content slots: the site name and tagline; the nav links; the locked teaser's lines (in `script.js`); the artwork SVG (each piece's extra scenery is a `__prop--N` group shown when the frame's `data-piece` is N); each series button's `data-ik-piece`, `data-ik-title` and `data-ik-note`; the hello text; the settings labels; the update log; the guestbook link; the footer. `data-ik-start` on the root picks which piece shows first (1-based; defaults to the last).

## Behaviour
- The series buttons and the ◀ ▶ steps swap the featured piece: they set `data-piece` on the frame, rewrite the title and note, and give the art a small pop.
- The `[LOCKED]` button shakes and writes a different teasing line into the status line on each click.
- Quick settings toggle the twinkling stars and the midnight colour mode and save both in `localStorage` under `ik:candy-sparkle-art-showcase:settings`.
- The sprinkle button counts your sprinkles in `localStorage` under `ik:candy-sparkle-art-showcase:sprinkles`.
- Reduced motion: the stars stop twinkling, and the shake, pop and hover lifts are skipped.

## Accessibility
Every control is a real link, button or checkbox with a dashed focus ring. The series buttons expose `aria-pressed`, the arrows have labels, the artwork has a text label, and the locked teaser and sprinkle count speak through polite live regions. Decorative stars and the padlock are hidden from screen readers. The page drops to one column at 320px.

## Remix ideas
- "Make it a spooky candy-corn version: orange and black, bat-shaped twinkles, and a locked crypt link."
- "Turn the featured frame into a polaroid on a corkboard and the series buttons into little paper tabs."
- "Give it a pastel space-station look: lavender and mint, a planet sticker logo, and pixel-star twinkles."
