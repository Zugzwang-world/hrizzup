# Footer trinket door
A tiny brass key under the footer links swings when you near it and opens a drawer of collectable knickknacks.
## What it is
A quiet little secret for the bottom of a page. Below the ordinary footer links sits one small trinket. It looks like decoration, but it is a door: click it and a drawer of curios slides open, each with a handwritten tag.
## Seen on
- [antikrist.lol](https://antikrist.lol/): a small trinket image below the footer links leads to a knickknacks page. Ours is an original rebuild of the idea, with the knickknacks shown in a drawer instead of a new page.
## Anatomy
- `.ik-footer-trinket-door` - the footer root, holds tokens and `data-ik-open`
- `__defs` - hidden SVG symbols for the trinkets
- `__links` and `__fine` - the ordinary footer
- `__trinket` - the small key link that opens the drawer
- `__shelf` - the drawer, with `__things` (a grid of `__thing` buttons), `__tag` and `__close`
## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | footer background |
| `--ik-surface` | drawer colour |
| `--ik-text` | text colour |
| `--ik-link` | links and highlight |
| `--ik-accent` | trinket icon colour |
| `--ik-border` | frame and divider |
| `--ik-font`, `--ik-mono` | body and tag fonts |
| `--ik-wiggle` | swing time (1s to 3s) |

Slots: the footer links, the fine print, each trinket's SVG and its `data-tag` caption.
## Behaviour
Click or press Enter on the key to toggle the drawer; Escape or the close button shuts it and returns focus to the key. Hovering or focusing a curio writes its tag into the label. Nothing is stored. Reduced motion removes the swing and the drop-in.
## Accessibility
The key is a link with an accessible name and `aria-expanded`. Curios are buttons. The tag is a polite live region. Contrast is high on the dark footer.
## Remix ideas
- A pixel-art gem under a neon footer that opens a "loot" inventory.
- A paper-cut moon that opens a page of dream notes.
- Swap the drawer for a full "knickknacks" page link, as on the original idea.
