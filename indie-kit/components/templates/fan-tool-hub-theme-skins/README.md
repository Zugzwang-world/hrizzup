# Fan tool hub with theme skins
A practical fan-site home: update log with history button, notice boxes, a working tool, RSS and button sidebar, and a footer dropdown that reskins the page and its header art.

## What it is
A starter for a fan site built around small utilities. The main column holds notices, one working tool (a hatch previewer for an invented game) and a dated update log; the right column holds links, an RSS link and a site button. The footer dropdown swaps three skins, changing both the colours and the header picture. On phones the sidebar folds into a menu button.

## Seen on
[bluemoonfalls.com](https://bluemoonfalls.com): borrows its structure and mood, an update column with a sidebar, notice boxes, a mobile menu, and a footer theme dropdown that swaps header art. Everything here is an original rebuild.

## Anatomy
- `__header` - banner with the swappable art (`__art`) and the title (`__brand`)
- `__menu` - mobile menu (`details`)
- `__notices` - three notice boxes (`notice-warning-boxes`)
- `__tool` - the hatch previewer (`fan-tool-pages`)
- `__updates` - three dated entries plus the history button (`changelog-update-log`)
- `__nav` - page links, including the guestbook (`guestbook-classic`)
- `__feed` - RSS link (`follow-feed-buttons`)
- `__buttons` - the 88x31 site button (`buttons-88x31-set`)
- `__footer` - disclaimer and the skin dropdown (`theme-switcher`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | body text |
| `--ik-accent` | links, headings, rules |
| `--ik-border` | box edges |
| `--ik-header-bg`, `--ik-header-text` | header band |
| `--ik-notice-bg` | notice boxes |
| `--ik-font-head`, `--ik-font-body` | fonts |

Add a skin by adding a `[data-theme="name"]` block of token values, a header scene SVG and an `option`. Slots: site name, tagline, notices, tool options, log entries, links.

## Behaviour
The script applies and remembers the skin (`ik:fan-tool-hub-theme-skins:theme`), shows or hides older log entries, and recalculates the hatch result as you change the egg or slider. No animation beyond smooth scrolling, which reduced motion switches off.

## Accessibility
All controls are native elements with visible focus. Results are polite live regions, the history button reports `aria-expanded`, and the skins keep at least 4.5:1 text contrast.

## Remix ideas
- Make the tool a calculator for your own hobby: a knitting yarn estimator or a tea-steeping timer.
- Add a dark skin with a starfield header and keep the same tokens.
- Replace the notice boxes with a single banner for a site you just moved house with.
