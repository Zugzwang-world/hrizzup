# Lace sticker sidebar shrine
A frilly, sticker-covered hobby home page with a sidebar and a cafe menu format.

## What it is
A starter for an illustration or hobby site: a lace-trimmed header, a sidebar with "directory" and "outgoing" groups, notice boxes, featured/latest cards, an update log with to-do, a working monthly poll, a themed cafe menu board, a button wall with a copyable link-back snippet and a small note box.

## Seen on
[nyaa.neocities.org](https://nyaa.neocities.org) - borrows the sidebar plus main-column structure and the themed cafe-menu page format. All art and text here are original.

## Anatomy
1. `__header` - title banner
2. `__sidebar` - two link groups with heart bullets and NEW badges (`sidebar-link-boxes`)
3. `__intro` - welcome text
4. `__notices` - please-read and screen-size boxes (`notice-warning-boxes`)
5. `__featured` - featured, latest page and latest photo cards
6. `__updates` - log and to-do (`changelog-update-log`, `todo-list`)
7. `__poll` - monthly poll (`poll-vote-widget`)
8. `__cafe` - menu board (`menu-board`)
9. `__buttons` - sites to visit and copyable banner code (`button-wall-88x31`, `link-back-button-code`)
10. `__shout` - note box (`chatbox-shoutbox`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text` | text |
| `--ik-accent`, `--ik-accent-2` | rose and plum accents |
| `--ik-border`, `--ik-lace` | borders and lace tint |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: poll names in `script.js` (`NAMES`), menu entries, link lists and the banner snippet.

## Behaviour
The poll keeps votes and the "voted" flag in `localStorage` under `ik:lace-sticker-sidebar-shrine:poll`. Notes are added to the page only (not saved). Copy uses the clipboard if allowed. Reduced motion stops the badge blink and bar animation.

## Accessibility
Poll uses a fieldset and legend; results in a polite live region; form fields have labels; focus outlines are visible.

## Remix ideas
- A moonlit gothic lolita version in black, burgundy and silver.
- Swap the cafe board for a "bookshelf" or "plant shop" listing.
- Make the sidebar a bottom tab bar on phones.
