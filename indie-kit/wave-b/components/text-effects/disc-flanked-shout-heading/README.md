# Disc-flanked shout heading
An all-caps call-to-action heading with double exclamation marks, flanked by two small spinning record discs.

## What it is
The loud little banner line that tops a club or webring page: one short shouted invitation, a pair of bouncing exclamation marks, and a tiny animated graphic on each side to catch the eye. Here the graphics are inline SVG records that spin in opposite directions.

## Seen on
- [cdring.neocities.org](https://cdring.neocities.org): at the top of the content, an all-caps "join us" style heading with double exclamation marks and a small animated graphic on each side. Our discs, colours, text and bounce are our own.

## Anatomy
- `.ik-disc-flanked-shout-heading` - root `h2`, holds the tokens and lays the three parts out in a row
- `__disc` - an inline SVG record on each side (`__disc--right` spins the other way), made of `__vinyl`, `__groove`, `__shine`, `__label` and `__hole`
- `__text` - the shouted words (written in normal case; CSS makes them capitals)
- `__bang` - the double exclamation marks, which bob up and down

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | heading font |
| `--ik-text-color`, `--ik-shadow-color` | text colour and its hard drop shadow |
| `--ik-size` | heading size (the discs scale with it) |
| `--ik-gap` | space between the discs and the words |
| `--ik-disc-size` | size of each disc |
| `--ik-disc-color`, `--ik-groove-color` | record body and its grooves |
| `--ik-label-color`, `--ik-shine-color` | centre label and the moving highlight |
| `--ik-spin-time`, `--ik-bounce-time` | spin and bounce speeds |

Slots: the heading words, and the two flanking graphics (swap each SVG for any small inline drawing).

## Behaviour
Pure CSS. The discs rotate forever, the right one in reverse, and the exclamation marks bob gently. On narrow screens the words wrap and the discs stay beside them. With reduced motion everything stands still.

## Accessibility
It is a real `h2`, so it sits in the page outline. The discs are `aria-hidden`. The words are typed in normal case and only styled as capitals, so screen readers say words, not letters. No flashing; the motion is slow and stops for reduced-motion users.

## Remix ideas
- Swap the records for two pixel-art hearts that pulse, for a crush-shrine heading.
- Use green text with a black shadow and two spinning CDs for a 2000s burn-a-disc look.
- Drop the size token and use it as a small sidebar shout above a guestbook link.
