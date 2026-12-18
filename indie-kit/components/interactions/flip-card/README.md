# Flip card
Three collectible trading cards that turn over in 3D to show a different back.

## What it is
Each card is one button with a front and a back face. Press it (click, tap, Enter or Space) and it spins around its vertical axis. Good for team pages, recipe cards, character sheets, or any "front says one thing, back says more" idea.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-flip-card` - root, tokens
- `__title`, `__lede` - heading and intro
- `__shelf` - flex row with the 3D perspective
- `__card` - the button; modifiers `--frog`, `--moth`, `--rock` only change colours
- `__face--front` (`__no`, `__name`, `__art`, `__stats`) and `__face--back` (`__back-title`, `__back-text`, `__back-foot`)
- `__all` - flips every card at once

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-text` | text colour on the page |
| `--ik-card-w` | card width (height follows the 5:7 ratio) |
| `--ik-card-edge`, `--ik-card-paper`, `--ik-card-ink` | gold edge, card face, ink |
| `--ik-back-a`, `--ik-back-b` | the back's gradient |
| `--ik-flip-time` | length of the spin |

Slots: each card's name, number, art (inline SVG), stats and back text.

## Behaviour
Clicking toggles `aria-pressed` on the button; CSS turns that into `rotateY(180deg)` with `backface-visibility: hidden` on both faces. The script also marks the hidden face `aria-hidden` and runs the "Flip all" button. Nothing is stored. With reduced motion the card swaps faces instantly and does not lift on hover.

## Accessibility
Cards are real buttons with `aria-pressed`, so state is announced; only the visible face is exposed to screen readers. Visible focus ring. Reduced motion removes the spin.

## Remix ideas
- Seaside postcards: front a photo, back a stamp and a message.
- Band members flip to reveal their favourite pizza topping.
- Pixel-art RPG character sheets with stat bars on the back.
