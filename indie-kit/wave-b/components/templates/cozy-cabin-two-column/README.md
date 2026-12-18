# Cozy cabin home page (two columns)
Warm wood-and-quilt personal home page: candle header, rooms nav with a currently box, welcome, updates, recipe card, buttons and footer.

## What it is
A complete starter home page for a slow, homely personal site. A wooden header carries the site name and a little candle you can actually light; a left column holds the "rooms" of the site and a "currently" box; the main column welcomes visitors, lists what's new, and shows a recipe card and some 88x31-style buttons. Everything sits on a stitched quilt-paper sheet over a gingham tablecloth.

## Seen on
- [cozyamanda.com](https://cozyamanda.com): the home page could not be read (its robots rules refused our one fetch), so this borrows only the cozy mood the site's name suggests; the structure, palette, art and words are our own.

## Anatomy
Sections in order, each with the kit pattern it corresponds to:

- `.ik-cozy-cabin-two-column` - the page shell: header across the top, two columns, footer
- `__header` - banner with `__candle` (inline SVG with `__flame` and `__glow`), `__title`, `__tagline` and the `__lamp` toggle button (pattern: header banner)
- `__nav` - left column: `__nav-title` and `__nav-list` of the site's rooms (pattern: sidebar-left-classic)
- `__status` - "currently" box with a `__status-list` of reading, sipping, mood (pattern: status box)
- `__main` - right column wrapper
- `__welcome` - greeting heading, intro paragraph and a `__note` (pattern: about-me-card)
- `__updates` - dated `__updates-list`, newest first (pattern: changelog-update-log)
- `__row` - holds the next two cards side by side, wrapping when narrow
- `__recipe` - lined recipe card with `__recipe-name` and `__recipe-steps`
- `__buttons` - 88x31-style link buttons, `__badge` with `--alt` and `--moss` variants
- `__footer` - sign-off line with a guestbook link

## Customise
| Token | Controls |
|---|---|
| `--ik-paper` | page and card background |
| `--ik-panel` | nav panel, footer and card shadow |
| `--ik-ink` | body text |
| `--ik-accent` | headings, links, main button colour |
| `--ik-moss` | dates, labels, focus ring |
| `--ik-wood`, `--ik-wood-text` | wooden header and frame, and text on it |
| `--ik-flame` | candle flame and the lit button |
| `--ik-stitch` | dashed stitching and dotted rules |
| `--ik-font-body`, `--ik-font-hand` | body and handwritten fonts |
| `--ik-radius` | corner rounding |
| `--ik-flicker-time` | candle flicker speed |

Slots: site name and tagline, the rooms list, the currently box, the welcome text, the updates list, the recipe card, the buttons, the footer line. `data-ik-lit="true"` on the root starts with the candle lit.

## Behaviour
The script finds every page shell, reads `data-ik-lit`, then any saved choice from `localStorage` (`ik:cozy-cabin-two-column:lit`, inside try/catch). The candle button toggles the `--lit` modifier, which shows the flame and glow, and updates its own label and `aria-pressed`. The flame flickers with a slow CSS animation; reduced motion keeps the flame lit but still. No sound.

## Accessibility
Navigation is a labelled `nav` of real links with `aria-current` on the home page; the candle toggle is a real button with `aria-pressed` and a visible focus ring; the SVG art is `aria-hidden`. Text colours are dark brown, rust and moss on cream, all above 4.5:1. Below 40rem the page becomes one column with the welcome first.

## Remix ideas
- Snowy cabin: swap the wood for pale birch, the flame for a blue string-light glow, and add a snowflake border.
- Autumn bakery: pumpkin and cinnamon tokens, a pie as the header art, and the recipe card moved to the top.
- Night-owl reading nook: deep navy paper, lamp-yellow accents and a "now reading" bookshelf in place of the buttons.
