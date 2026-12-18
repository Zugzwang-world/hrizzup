# Frosty numbered catalog with drawer menu
Wintry freebies home page: drawer menu bar, snowy banner, restock stamp, intro, numbered shelf of layout previews, footer and copyable site button.

## What it is
A complete starter home page for a "help yourself" freebies site: someone who gives away layouts, graphics or code snippets. A slim top bar opens a drawer menu, a hand-drawn winter banner sets the season, a tilted stamp says when the shelf was last restocked, and a stitched intro box explains the rules. Most of the page is a numbered shelf of entries, each with a tiny drawn preview of the layout, a title, a NEW badge where needed and a short how-it-works note (one shelf is left empty on purpose, as a joke). It ends with a ribbon footer of links and a link-back button with copyable code.

## Seen on
- [teppyslayouts.neocities.org](https://teppyslayouts.neocities.org): borrowed the page's structure and mood (menu-toggle top bar, seasonal header, last-updated line, take-and-adapt intro, long numbered list of layout thumbnails with notes, footer links, copyable link-back button). All art, names and text here are new.

## Anatomy
Root: `.ik-frosty-numbered-catalog-drawer` (the whole page shell). Sections in order, each with the kit pattern it corresponds to:

1. `__topbar` with `__sitename`, `__toggle` (`__burger`, `__toggle-text`): **mobile-drawer-retro**
2. `__drawer` (`__drawer-title`, `__drawer-list`): **mobile-drawer-retro**
3. `__banner` (inline SVG `__banner-art` with `__sky`, `__moon`, `__hill`, `__pine`, `__cabin`, `__banner-title`; falling `__flake` spans): **seasonal-header-banner**
4. `__updated`: **last-updated-stamp**
5. `__intro` (`__intro-title`): **freebie-usage-intro**
6. `__catalog` with `__catalog-title` and `__list` of `__item` (`__num`, `__item-title`, `__thumb` with variants `--sidebar`, `--right`, `--three`, `--grid`, `--box`, `--dark`, `--column`, `--tabs`, `--split`, `__thumbs` for a pair, `__note`, `__badge`, `__item--missing`): **index-card-grid** with **new-updated-badge-inline**
7. `__footer` (`__footer-title`, `__trinkets`, `__greeting`, `__footer-links`, `__footer-nav`): **footer-link-bar**
8. `__linkback` (`__button`, `__code-label`, `__code`, `__copy`, `__copied`): **link-back-button-code**

## Customise
| Token | What it sets |
|---|---|
| `--ik-bg` | night backdrop and thumbnail page colour |
| `--ik-frost` | snow dots, light borders, soft accents |
| `--ik-paper` | card and box background |
| `--ik-ink` | main text and hard borders |
| `--ik-muted` | notes and small print |
| `--ik-accent` | top bar, headings, number tags, links |
| `--ik-accent-ink` | text on accent and pine |
| `--ik-pine` | second accent: shadows, shelf heading |
| `--ik-font` | body font |
| `--ik-font-head` | headings and banner title |
| `--ik-font-mono` | numbers, stamps, menus, code |
| `--ik-speed` | snowflake fall time |

Slots: site name, drawer links, banner art and title, last-updated date, intro text, catalog entries (number, title, one or two thumbnails, note, NEW badge), footer title, trinkets, greeting, links and nav, link-back button and its code. Swap a thumbnail's look by changing its `__thumb--*` variant class.

## Behaviour
`script.js` opens and closes the drawer from the menu button (Escape also closes it and returns focus), and the copy button puts the button code on the clipboard, falling back to selecting the text with a "press ctrl+c" hint. Nothing is stored. Snowflakes drift down the banner and the footer trinkets bob gently in CSS; reduced motion stops both and removes the thumbnail lift.

## Accessibility
The menu toggle is a real `<button>` with `aria-expanded` and `aria-controls`; the drawer uses `hidden` so it leaves the tab order when closed. Each thumbnail link has an `aria-label` naming the layout; numbers are decorative because the list is an `<ol>`. The banner SVG has a text description, flakes and trinkets are hidden from screen readers, copy results are announced in a polite live region, and every control shows a dashed focus outline. Text meets 4.5:1 on its background.

## Remix ideas
- "Make it a spring seed-packet shop: pastel greens, a garden banner, and numbered seed packets instead of cards."
- "Turn the shelf into a dark gothic apothecary: black paper, bone-white text, bottles as thumbnails, candles instead of snow."
- "Give it a 90s software catalogue feel: grey bevelled boxes, floppy-disk number tags and a pixel banner."
