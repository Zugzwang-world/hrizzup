# Memento box home page (small web)
A plain, script-free home page in the small-web spirit: one picture, a short blurb and tidy drawers of links.

## What it is
A starter for a minimal personal site that loads instantly and reads well anywhere, including text readers. Invented owner and links.

## Seen on
[solflo.neocities.org](https://solflo.neocities.org): borrows the plain single-column "memento box" structure, the Gemini link section and the browser-driven light and dark colours. Original rebuild; no text or art copied.

## Anatomy
- `__top` - top line and the colour picker (theme-switcher)
- `__image` - an inline SVG drawing with caption
- `__about` - webmaster blurb
- `__now` - links to a now page and a haunts page (now-page-block)
- `__directory` - collapsible drawers made with `details` (site-directory-details)
- `__gemini` - Gemini addresses plus a web-portal fallback (gemini-protocol-links)
- `__follow` - feed and status profile links (follow-feed-buttons)
- `__footer` - last-tidied line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and drawer colours |
| `--ik-text`, `--ik-accent` | text and link colours |
| `--ik-border` | rules and outlines |
| `--ik-heading-font`, `--ik-body-font` | font stacks |
| `--ik-measure` | text column width |

Slots: every line of copy, the drawers and the link lists. The dark palette lives in the `prefers-color-scheme` block and the two override rules.

## Behaviour
No JavaScript. Colours follow the browser's light or dark setting; three radio buttons (styled as small tabs) force light or dark using `:has()`. Drawers open and close natively. Nothing animates or is stored.

## Accessibility
Native `details`, links and radio inputs; visible focus; high-contrast text in both schemes; the picture has a text description.

## Remix ideas
- A sepia field-notebook look with a hand-drawn border.
- A green-screen terminal skin with the same drawers.
- Swap the box drawing for a pressed-flower page and rename the drawers as herbarium sheets.
