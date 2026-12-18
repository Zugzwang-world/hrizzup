# Twin return anchors
A pair of footer pills: one jumps to the top of the page, the other straight back to the menu.

## What it is
Long pages need a way back up. Instead of one floating button, this puts two honest links in the footer: "top of the page" and "back to the menu", so keyboard and phone readers can skip straight to navigation.

## Seen on
[kalechips.neocities.org](https://kalechips.neocities.org): its footer has separate anchors back to the top and back to the menu. Ours is an original rebuild of the idea, with our own code and text.

## Anatomy
- `.ik-twin-return-anchors` - root nav, holds the tokens
- `__link` - each pill; `__link--menu` is the menu one (dotted border)
- `__arrow` - decorative arrow, hidden from screen readers

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the links |
| `--ik-color`, `--ik-bg`, `--ik-border` | pill colours |
| `--ik-focus` | keyboard focus ring |
| `--ik-radius` | pill rounding |
| `--ik-gap` | space between the pills |

Slots: the link texts and the two targets. Give your page an `id="top"` (or point at `#`) and your menu an `id="menu"`.

## Behaviour
No JavaScript: plain in-page links. The small hover lift is off with reduced motion.

## Accessibility
Both are real links inside a nav labelled "Back up the page", so they show up in screen-reader landmark lists. The arrows are hidden from screen readers, the focus ring is thick and high-contrast, and nothing moves for visitors who ask for reduced motion.

## Remix ideas
- Add a third pill for "skip to the comments" on long posts.
- Swap the arrows for tiny pixel leaves or acorns.
- Pin the pair to the bottom corner on tall pages, still as plain links.
