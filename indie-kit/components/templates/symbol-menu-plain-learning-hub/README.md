# Plain learning hub with symbol-per-link menu
A calm, plain-HTML hub whose menu gives every link its own little symbol.

## What it is
A narrow page with a header drawing, a short welcome with a find-a-page filter, fourteen menu links (symbol, name and an optional bracketed note), a rule, a webring badge and a footer badge. One label shows its rename history with strike-through.

## Seen on
[letslearntogether.neocities.org](https://letslearntogether.neocities.org) - borrows its structure and mood (header image, symbol-led vertical menu, one webring badge, made-with badge, struck-through rename). Ours is an original rebuild.

## Anatomy
1. `__header` - picture and title
2. `__intro` - welcome, an "on the desk this week" note (`__now`) and filter
3. `__nav` / `__links` - symbol links (`decorated-unicode-headings`, `sidebar-link-boxes`; the `__old` label is `new:struck-through-nav-label`)
4. `__rule` - divider
5. `__webring` - badge (`webring-badge-widget`)
6. `__footer` - badge and copyright (`site-badges-made-with`)

## Customise
| Token | Controls |
|---|---|
| `--ik-page-bg`, `--ik-surface` | column, field |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, links, symbols |
| `--ik-border` | rule and frame |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: each menu item's symbol, name and note.

## Behaviour
Typing in the filter hides links that do not match and says how many remain. Nothing is stored. No animation.

## Accessibility
Symbols hidden from screen readers, plain text links, a status line for the filter, visible focus.

## Remix ideas
- Use emoji for a friendlier look.
- Move the menu into two boxed columns.
- Put the renamed-label history in a hover note.
