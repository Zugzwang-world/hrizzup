# FAQ block
A gothic frequently-asked-questions list of native expanding items with open-all and close-all buttons.

## What it is
The FAQ page of a fan club, shrine or tiny business. Each question is a line that opens to show its answer. This version belongs to an invented candle society: plum-black panel, double gold frame and a four-pointed star that turns when an item opens.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [funnyorangecat.neocities.org](https://funnyorangecat.neocities.org/) - FAQ noting mobile support in progress and how to view source.
- [nomnomnami.com](https://nomnomnami.com/) - FAQ section above a contact form.
- [ourpleguy.neocities.org](https://ourpleguy.neocities.org/) - Four Q&A pairs about story, characters, updates and playable content.
- [plasticdino.net](https://plasticdino.net/) - Bold question headings with short answers about reuse of the work, site help, tools and the username meaning.
- [vanillamilkshake.neocities.org](https://vanillamilkshake.neocities.org/) - Frequently-asked-questions section near the bottom.

## Anatomy
- `.ik-faq-block` - root, tokens
- `__head` - `__orn`, `__title`, `__sub` and `__tools` (the two buttons, `data-act="open"` or `"close"`)
- `__list` - holds the items
- `__item` - a native `details`; its `summary` is the question and a `p` is the answer

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-open-bg` | panel and open-item backgrounds |
| `--ik-text`, `--ik-muted` | question and answer text |
| `--ik-accent` | title, hover, open marker |
| `--ik-gold` | frame, ornament, links, buttons |
| `--ik-border` | dividers |

Slots: add a question by copying a `details`; start with `open` on any you want showing.

## Behaviour
Items open and close with the browser's own details behaviour. The two buttons open or close all of them at once. Nothing is stored. The answer fades in, the star turns and the candle flame in the header flickers; reduced motion removes all three. The crescent moon and candle are inline SVG, hidden from screen readers.

## Accessibility
Native keyboard and screen-reader support from `details`. Visible focus outline on questions and buttons. Contrast of the muted answer text on the dark panel is above 4.5:1.

## Remix ideas
- A bright sticker-book version with rounded question bubbles.
- An old computer help file with a tree on the left and a text pane on the right.
- A cottagecore seed packet FAQ with pressed-flower bullets.
