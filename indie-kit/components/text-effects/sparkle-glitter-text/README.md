# Sparkle glitter text
Glitter-filled script lettering with four-point stars that pop in and out across it, plus a button to shake out a burst.

## What it is
A headline filled with a pink and ice-blue gradient peppered with tiny glints. A small script drops short-lived star shapes at random spots over the words, where they grow, turn and vanish.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [y2kid.xyz](https://y2kid.xyz/) - Two mirrored angel GIFs flanking the intro.

## Anatomy
- `.ik-sparkle-glitter-text` - root, tokens, `data-ik-rate`, `data-ik-max`
- `__card` - dance card whose item names use `__words--mini`
- `__badge`, `__words--badge` - tilted pill with glitter text
- `__small`, `__line` - plain text

Every `__words` element gets the glitter fill; stars land on a random one of them.
- `__title` and `__words` - the headline; `__words` is the box the stars are placed in
- `__star` - one sparkle, created and removed by the script
- `__btn` - burst button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-panel`, `--ik-border` | panel and frame |
| `--ik-text` | normal text colour |
| `--ik-glitter-a`, `--ik-glitter-b`, `--ik-glitter-c` | glitter gradient stops |
| `--ik-spark`, `--ik-spark-glow` | star colour and glow |
| `--ik-spark-time` | lifetime of a star |
| `--ik-size` | headline size |

Slots: headline text, small line, body line, `data-ik-rate` (ms between stars), `data-ik-max` (most stars at once).

## Behaviour
An interval spawns one star at a time, up to the maximum. It stops when the tab is hidden or the component scrolls off screen and restarts when it returns. Stars remove themselves when their animation ends. Nothing is stored. With reduced motion the interval never runs: five still stars appear, and the button adds three.

## Accessibility
The headline is plain text; stars are `aria-hidden` and ignore the pointer. Fewer than about four stars appear per second, none of them blink. The button is a real button with visible focus.

## Remix ideas
- Gold glints on dark red for a gothic "midnight mass" invite.
- Tiny hearts instead of stars on a kawaii profile name.
- Snowflake sparkles falling only on the word "winter" in a seasonal banner.
