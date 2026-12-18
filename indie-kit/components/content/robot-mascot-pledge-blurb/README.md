# Robot mascot pledge blurb
A drawn robot mascot waves beside a speech-bubble quote and a bold health reminder strip.

## What it is
A site spokesperson: an inline-SVG robot with a blinking face, a quote in a speech bubble, and a loud reminder strip underneath. A button cycles through other tips.

## Seen on
- [bluef00t.neocities.org](https://bluef00t.neocities.org/): a recurring robot mascot with a quoted blurb and a bold health reminder. Ours is an original rebuild of the idea, with our own robot, name and words.

## Anatomy
- `.ik-robot-mascot-pledge-blurb` - root card with the tokens
- `__kicker` - the small heading line
- `__figure`, `__robot`, `__name` - the SVG mascot and its caption
- `__quote` - the speech bubble (a `blockquote` with a `footer`)
- `__pledge` - the bold reminder strip
- `__next` - the button for another tip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-paper`, `--ik-ink`, `--ik-border` | card colours and outline |
| `--ik-metal`, `--ik-screen`, `--ik-glow` | robot body, face screen, eyes and lights |
| `--ik-accent`, `--ik-pledge-text` | reminder strip |

Slots: kicker, mascot name, quote, attribution and reminder text; the tips live in the `TIPS` array in script.js.

## Behaviour
The button swaps the quote text for the next tip, wrapping around. Nothing is stored. Eyes blink and the arm waves with CSS; both stop under reduced motion.

## Accessibility
The SVG carries a text label. The button is native and has a visible focus outline. The quote is plain text.

## Remix ideas
- A kawaii pink ghost mascot with a "drink water" reminder.
- A pixel-art dog with a "back up your files" reminder.
- A moth mascot in a gothic frame telling visitors to go to bed.
