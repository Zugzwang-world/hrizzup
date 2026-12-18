# Confetti drift
Slow, tumbling paper confetti drifting down a party page with fluttering bunting; tap anywhere or press the button to pop a burst.

## What it is
A celebration background. Each piece of confetti (a strip, dot, triangle or squiggle) falls slowly, sways, spins and flips so it flashes thin and wide like real paper. A burst shoots extra pieces upward from where you tapped, then they drift down too and leave the screen.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-confetti-drift` - root, tokens and `data-ik-*` settings
- `__bunting` - SVG string and `__flag--1` to `--5` triangles
- `__canvas` - the confetti
- `__card` - invitation: `__kicker`, `__title`, `__text`, `__row` with `__link` and `__pop` (button)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg-top`, `--ik-bg-low` | page gradient |
| `--ik-c1` to `--ik-c5` | confetti and flag colours (`#rrggbb`) |
| `--ik-card`, `--ik-ink` | invitation colours |
| `--ik-font`, `--ik-body-font` | fonts |

Slots: invitation text, `data-ik-count` (pieces, up to 300) and `data-ik-speed`.

## Behaviour
The loop stops when the tab is hidden or the section leaves the screen. Tapping empty space, or pressing the button, adds 42 pieces that are removed once they fall past the bottom. With reduced motion the confetti is still, and bursts just scatter pieces into place. Nothing is stored.

## Accessibility
The canvas is decorative. The button is a real button; the link and button have clear focus outlines. Motion is slow, and the flags' sway is a few degrees. The invitation text is dark on cream.

## Remix ideas
- New Year's Eve: black and gold, tiny stars, a countdown card.
- Cherry-blossom petals in pink drifting sideways on a spring blog.
- Autumn leaves with a wind slider for a hiking diary.
