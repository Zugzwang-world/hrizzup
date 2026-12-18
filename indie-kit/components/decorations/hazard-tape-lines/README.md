# Hazard tape lines
Slanted warning-tape banners, three flavours, around an under-construction card.

## What it is
A stack of caution-tape lines in the style of an unfinished page: radioactive green, crime-scene yellow and biohazard orange, each scrolling its joke wording. In the middle a card says the page is still being built, with a striped progress bar.

## Seen on
- [underwhite.neocities.org](https://underwhite.neocities.org/) - caution-tape style banner lines in radioactive and crime-scene wording. Ours is an original rebuild of the idea; the wording and art are our own.

## Anatomy
- `.ik-hazard-tape-lines` - root section
- `__tape` with `--glow`, `--scene`, `--bio` and `--reverse` modifiers - one tape
- `__track` - the scrolling text (two identical spans, so the loop is seamless)
- `__card`, `__title`, `__text`, `__meter`, `__small` - the notice
- `__pause` - button that stops the scroll

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | tape/heading and body fonts |
| `--ik-yellow`, `--ik-scene-bg`, `--ik-glow`, `--ik-bio` | the four tape colours |
| `--ik-black` | stripes and tape text |
| `--ik-card-bg`, `--ik-card-ink` | card colours |
| `--ik-speed` | loop time |
| `--ik-tape-height` | thickness |

Slots: the text in each track (keep the two spans identical), the card copy, and the width of `__meter span`.

## Behaviour
The tapes scroll with CSS. The script only wires the Pause button and starts paused if the visitor prefers reduced motion. Nothing is stored.

## Accessibility
Tapes are `aria-hidden` decoration, so the card is the readable content. The pause control is a real button with `aria-pressed`. Tape text is black on bright yellow, green or orange.

## Remix ideas
- Pastel pink "sparkle zone" tape with hearts instead of stripes.
- A single tape pinned across the top as a site-wide banner.
- A museum version with velvet rope and brass posts.
