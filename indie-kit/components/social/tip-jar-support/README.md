# Tip jar
A glass jar that fills with coins as visitors drop them in, with a goal bar and a short pitch.

## What it is
The "support this site" box, as a little scene: an inline-SVG jar, a hand-lettered pitch, three coin sizes and a goal meter. Dropped coins fall into the jar and the coin level rises. It is play-money only; wire the button to your own tip page.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [caduceusthedealer.neocities.org](https://caduceusthedealer.neocities.org/) - Patreon link noting work is free, tips optional.
- [corru.works](https://corru.works/) - Ko-fi supporters link.
- [devhank.neocities.org](https://devhank.neocities.org/) - Support row with 'pick a drink' wording and donation buttons.
- [dreamy.neocities.org](https://dreamy.neocities.org/) - Patreon button near the bottom.
- [erikhoudini.com](https://erikhoudini.com/) - Support panels with tiered membership lists and Patreon, Ko-fi and shop buttons.
- [petrapixel.neocities.org](https://petrapixel.neocities.org/) - Ko-fi tip jar and follow buttons with Kirby sprite.

## Anatomy
- `.ik-tip-jar-support` - root; `data-ik-goal` is the target, `data-ik-start` coins already given
- `__jarbox` with `__jar` (SVG: `__coins`, `__cover`) and `__drops` for falling `__coin`s
- `__panel` with `__title`, `__pitch`, `__tally` (`__have`, `__goal`), `__meter` / `__fill`
- `__amounts` - radio choices (`__amt`)
- `__actions` - `__drop`, `__empty`; `__msg` - thank-you line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-glass`, `--ik-outline` | jar glass and outline |
| `--ik-coin`, `--ik-coin-dark` | coins |
| `--ik-lid`, `--ik-label` | jar lid and label |
| `--ik-accent` | meter and button colour |
| `--ik-fall-time` | coin fall duration |

Slots: the title, the pitch, the goal and starting numbers, the jar label (edit the SVG text).

## Behaviour
Choosing an amount and pressing "Drop them in" adds that many coins (never beyond the goal), animates the coins falling, raises the jar and the meter, and stores your own total in `localStorage` as `ik:tip-jar-support`. "Empty the jar" resets your share. Nothing is paid. With reduced motion the level just changes.

## Accessibility
Amounts are native radios in a fieldset, buttons are real buttons, progress is stated in text ("23 of 40 coins"), the thank-you line is a status region, the jar art is decorative and hidden.

## Remix ideas
- A pixel-art piggy bank with a coin slot and chiptune plink.
- A gothic offering bowl that fills with candles.
- A stack-of-books progress tower for a reading-fund page.
