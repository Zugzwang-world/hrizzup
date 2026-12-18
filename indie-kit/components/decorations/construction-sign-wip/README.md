# Construction sign and work-in-progress links
An "under construction" banner with a swinging hazard sign, caution tape, struck-through unfinished links and a progress bar you can speed up.

## What it is
The honest way to publish half a website. A yellow diamond sign swings over the headline, caution tape scrolls above and below, the amber lamp pulses, and navigation shows unfinished pages struck through with a little "soon!" tag. A foreman mole in a hard hat sits at the right: tap it and it hammers, pushing the build progress up a few percent.

## Seen on
[foggybear42.site](https://foggybear42.site/home): a construction sign graphic and strikethrough links mark work in progress. Ours is an original rebuild of the idea, with our own sign, mole and copy.

## Anatomy
- `.ik-construction-sign-wip` - root, with `data-ik-progress` (the starting percentage)
- `__tape` - caution tape; `__banner`, `__sign`, `__title`, `__sub`, `__lamp` - the banner
- `__mole` - the foreman button (art, hammer and a "tap me" tip)
- `__nav`, `__link` with `--now` and `--wip`, `__soon` - navigation and the unfinished-page tag
- `__meter`, `__fill`, `__pct`, `__list` and `__item` (`--done`, `--doing`, `--todo`) - progress and checklist

## Customise
| Token | Controls |
|---|---|
| `--ik-yellow`, `--ik-black` | hazard colours |
| `--ik-panel`, `--ik-panel-light` | panels |
| `--ik-text`, `--ik-muted`, `--ik-link` | text colours |
| `--ik-accent` | strike-through, tag and lamp |
| `--ik-bar` | progress bar |
| `--ik-stripe-time` | tape scroll time |
| `--ik-font` | body font |

Slots: title, subtitle, links (use `__link--wip` for unfinished ones), checklist items and `data-ik-progress`.

## Behaviour
Each tap on the mole adds 1 to 3 percent, updates the bar, the number and `aria-valuenow`, and plays three hammer swings with a puff of dust. At 100% the next tap starts over. The value is remembered in `localStorage` under `ik:construction-sign-wip`. With reduced motion the numbers still change but nothing moves.

## Accessibility
The mole is a button with a descriptive label and a visible focus ring. Unfinished links have `aria-disabled` and a text tag, so they do not rely on the strike-through alone. The progress bar is a labelled `progressbar`. No fast flashing: the lamp fades at about once a second.

## Remix ideas
- A space-station "systems offline" version with red tape and a countdown.
- A cosy garden-shed take: seed-packet sign, a watering-can foreman.
- Replace the mole with a visitor counter that counts "builders helped".
