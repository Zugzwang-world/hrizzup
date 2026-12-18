# Banner blurb cards
A stack of wide linked cards, each a patterned banner with a bold title and short blurb.

## What it is
A front page that sends visitors to the four rooms of a small web empire. Every card is a banner on the left (pure CSS pattern plus a big glyph), a title and blurb in the middle, and an arrow tab on the right. Cards lift on hover like paper stickers.

## Seen on
- [erikhoudini.com](https://erikhoudini.com/): image cards, each a linked banner with a bold title and blurb leading to different sections. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-banner-blurb-cards` - root, tokens
- `__head`, `__eyebrow`, `__title` - heading
- `__list`, `__item`, `__card` - list and link cards (`--blog`, `--mag`, `--crypt`, `--collective`)
- `__banner`, `__art` - patterned banner and its glyph
- `__text`, `__name`, `__blurb` - words
- `__go` - the arrow tab

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | title and blurb fonts |
| `--ik-bg`, `--ik-text`, `--ik-border` | panel colours |
| `--ik-blog`, `--ik-mag`, `--ik-crypt`, `--ik-collective` | banner colours |
| `--ik-hover` | hover speed |

Slots: titles, blurbs, glyphs, link targets. Add a card by copying one `li` and a banner colour rule.

## Behaviour
No script. Hover or focus lifts the card, zooms the glyph and widens the arrow tab. Reduced motion turns these off.

## Accessibility
Whole card is one link; focus outline is thick and blue. Banner art is `aria-hidden`. Under 480px the arrow tab hides and the banner shrinks.

## Remix ideas
- Swap patterned banners for painted landscape thumbnails.
- A museum-label version: serif type, thin rules, numbered rooms.
- Make the banners horizontal strips that slide sideways on hover.
