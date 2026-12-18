# Link hover effects
Eight CSS-only link hover styles (underline grow, highlighter, brackets, wavy, arrow, stamp, strike, lift) on a photocopied zine page.

## What it is
A set of drop-in hover styles for links. Each is a modifier class on `.ik-link-hover-effects__link`, so pick the one you like and delete the rest.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [arkmsworld.neocities.org](https://arkmsworld.neocities.org/) - A single inline word link in italic body copy is the only way forward.

## Anatomy
- `.ik-link-hover-effects` - root; tokens live here
- `__link` - the shared link base
- `__link--grow`, `--marker`, `--brackets`, `--wavy`, `--arrow`, `--invert`, `--strike`, `--lift` - the eight effects
- `__head`, `__grid`, `__col`, `__list`, `__foot` - the zine layout around them

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and link fonts |
| `--ik-paper`, `--ik-ink` | page and text colour |
| `--ik-accent`, `--ik-accent-2` | hover colours and the focus ring |
| `--ik-marker` | highlighter swipe and lift shadow |
| `--ik-speed` | transition length |

Slots: the link texts and the blurbs under them.

## Behaviour
Pure CSS, no script, nothing stored. Effects run on `:hover` and `:focus-visible`. With reduced motion every transition is removed and the tilt on the page and the stamp is dropped.

## Accessibility
Links are real anchors; keyboard focus gets the same effect as the mouse plus a blue outline. Colour is never the only change: each effect also adds a line, shape or movement. Touch taps show the hover state until the next tap.

## Remix ideas
- Neon sign links that light up a glow tube on hover over a dark brick wall.
- Pixel-art links whose underline is a row of hearts that fills left to right.
- Cottagecore links with a hand-drawn vine that grows under the text.
