# Please-don't-hotlink button
A link-back button whose tooltip says: take it, but host it yourself.

## What it is
A site button (88 by 31 pixels, shown at 3x so it fills its spot) with a speech tooltip that politely asks other webmasters to save the image to their own web space instead of linking to yours. Below it, a colour picker and the copyable code.

## Seen on
- [palmistshouse.net](https://palmistshouse.net/) - a button whose tooltip says others may use it freely but should not hotlink it. Ours is an original rebuild of the idea; the button art and words are invented.

## Anatomy
- `.ik-please-dont-hotlink-button` - root panel (`data-ik-code-src`, `data-ik-open`)
- `__ways` - the colour radios
- `__button` with `--moss`, `--berry`, `--night` - the button itself; `__mug` and `__label` are its art
- `__why` - the "?" button that opens the tip; `__tip` - the tooltip
- `__code`, `__copy`, `__status` - the embed code and copy button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-panel`, `--ik-light`, `--ik-dark` | the bevelled panel |
| `--ik-ink`, `--ik-accent` | text and accent |
| `--ik-tip-bg`, `--ik-tip-border` | tooltip |
| `--ik-scale` | button zoom |

Slots: button words, tooltip text, `data-ik-code-src` (the image name used in the code), `data-ik-open="false"` to start with the tip closed.

## Behaviour
Choosing a colour swaps the button and rewrites the code. The tip shows on hover or keyboard focus of the button, and the "?" button pins it open or shut; Escape closes it. "Copy code" uses the clipboard when allowed and otherwise selects the text. Nothing is stored. Reduced motion removes the fade.

## Accessibility
The tip is `role="tooltip"` and referenced by `aria-describedby`; the "?" button reports `aria-expanded`. The copy result is read out through a status region. All controls work by keyboard.

## Remix ideas
- A pixel-art cat button with a speech bubble instead of a tooltip.
- Several buttons in a rack, each with its own size and code.
- A "please credit me" variant with a one-click credit line.
