# Animation warning gate
An entry note that warns a site is full of moving stickers, shows how to turn animation off on any device, and has a working freeze switch.

## What it is
A courteous "before you enter" screen for a very animated personal site. It explains how to reduce motion in the system and browser, offers a freeze switch for this site's own stickers, then lets the visitor in. The inside page keeps the choice.

## Seen on
[ransei.neocities.org](https://ransei.neocities.org/): a note explaining how to disable animations and GIFs before entering. This is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-animation-warning-gate` - root; gets `--frozen`
- `__confetti` and `__bit` - floating decorations
- `__gate` (`data-view="gate"`) with `__kicker`, `__title`, `__lede`, `__stickers`, `__howto`, `__list`
- `__buttons` and `__btn` - freeze and enter
- `__inside` (`data-view="inside"`) - the page behind the gate

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line` | note paper |
| `--ik-ink` | text and outlines |
| `--ik-pink`, `--ik-mint`, `--ik-lilac`, `--ik-yellow` | palette |
| `--ik-font` | font |
| `--ik-bounce` | bounce period |

## Behaviour
"Freeze animations" adds a class that stops every animation. The choice is stored under `ik:animation-warning-gate`; with no choice and reduced motion on, it starts frozen. "Enter" swaps the gate for the inside page and moves focus to the right button.

## Accessibility
All controls are buttons; the freeze button reports `aria-pressed`; decorations are `aria-hidden`; nothing flashes.

## Remix ideas
- A spooky gate with flickering candles and a "dim the flicker" switch.
- A tiny pixel doorway that opens when you press enter.
- A shop-front sign: "sparkles: ON/OFF" with a pull-cord.
