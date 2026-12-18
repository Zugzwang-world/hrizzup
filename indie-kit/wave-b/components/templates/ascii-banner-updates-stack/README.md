# ASCII banner updates stack home page
A zine illustrator's stacked home page: typed-character banner, casual dated updates with taped photos, bobbing-bullet nav, friends' buttons, stamps and footer.

## What it is
A complete starter home page for someone who draws and prints little zines. Everything stacks down the page like a scrapbook: a big banner spelled out in `#` characters, a run of chatty dated updates (unknown days written as `??`), a short link list whose bullets bob like tiny GIFs, a strip of 88x31 buttons for friends' sites, a strip of perforated stamps and a one-line footer, all on a dotted tile. On wide screens the link list sits beside the updates; at 320px it all collapses to one column.

## Seen on
- [rubbergarage.neocities.org](https://rubbergarage.neocities.org): borrowed the stacked order (typed banner, dated updates with photos, small animated-bullet link list, button strip, stamp strip, footer) and the loose, self-mocking diary mood. Every word, name and drawing here is new.

## Anatomy
1. `__banner` (pattern `ascii-art-banner`): `__ascii` is a `<pre>` with `role="img"` and the site name as its label; `__title` is the line under it.
2. `__body` wraps the next two sections in a grid.
3. `__updates` (pattern `changelog-update-log`): `__entries` list of `__entry` items, each with `__date`, text and an optional `__photo` (`photo-frames-set`, taped, with `__art` inline SVG and `__caption`; `__photo--right` tilts the other way).
4. `__nav` (pattern `icon-button-nav`): `__nav-list` of `__nav-item` / `__nav-link`, each with an animated `__bullet` glyph, plus `__nav-note`.
5. `__buttons` (pattern `button-wall-88x31`): `__button-list` of `__button` links, styled by `__button--ink`, `--accent`, `--link`, `--paper`, `--tile`.
6. `__stamps` (pattern `stamp-collection-wall`): `__stamp-list` of `__stamp` items with a perforated edge, each holding a `__stamp-face` and `__stamp-glyph`; colours `__stamp--accent`, `--tile`, `--link`, `--paper`.
7. `__footer` (pattern `footer-link-bar`): one line of small print.

Shared: `__heading` gives every section its `+--[ name ]--+` look. The dotted page tile (`tile-patterns-set`) lives on the root.

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | panel and stamp-edge colour |
| `--ik-ink` | text, borders, hard shadows and footer |
| `--ik-accent` | dates, banner shadow, bullets and ascii brackets |
| `--ik-link` | link colour and teal art |
| `--ik-tile-a`, `--ik-tile-b` | the dotted background tile, tape and photo shadow |
| `--ik-font-body`, `--ik-font-mono`, `--ik-font-hand` | body, typed and handwritten fonts |
| `--ik-border`, `--ik-shadow` | panel border width and hard shadow offset |
| `--ik-gap` | space between and around sections |
| `--ik-bob-time` | speed of the bobbing nav bullets |

Slots: the banner letters and title, each update (date, text, optional photo and caption), the nav links and note, the friends' buttons, the stamps, the footer line. To redraw the banner, type a new name in `#` characters inside `__ascii` and change its `aria-label`.

## Behaviour
No script. The nav bullets bob in two hard steps (like a small GIF), buttons and nav links lift slightly on hover and focus. The nav sticks beside the updates on wide screens. Reduced motion stops the bobbing and the hover transitions. Nothing is stored.

## Accessibility
The banner is announced once as the site name instead of as a pile of `#` signs; the real page title is an `<h1>`. Sections are labelled by their headings, links are real `<a>` elements with a dashed focus ring, decorative glyphs and SVG art are hidden from screen readers, and text meets 4.5:1 contrast on its panel.

## Remix ideas
- "Make it a night-time version: ink-blue paper, cream text and a glowing moth-green accent, with the tile turned into tiny stars."
- "Swap the typed banner for a ransom-note banner of cut-out letters and turn the stamps into die-cut stickers."
- "Make the updates a short scrolling box with a 'more updates' link, and add a webring bar above the footer."
