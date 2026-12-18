# Gradient text
Headlines filled with a gradient: a sliding sunset, a banded chrome and a cool mint, in a vaporwave poster panel.

## What it is
Text whose fill is a CSS gradient clipped to the letters. The sunset line slowly slides its colours; chrome and mint are static. No script.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-gradient-text` - root, tokens, panel
- `__eyebrow` - small caps line above
- `__title` - gradient headline (default sunset, animated)
- `__title--chrome` - banded metal gradient
- `__title--mint` - two-colour cool gradient
- `__note` - plain caption

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | headline font |
| `--ik-panel`, `--ik-border` | panel colour and frame |
| `--ik-grad-1` to `--ik-grad-3` | sunset stops |
| `--ik-chrome-1` to `--ik-chrome-3` | chrome stops |
| `--ik-mint-1`, `--ik-mint-2` | mint stops |
| `--ik-note` | small text colour |
| `--ik-speed` | sunset slide time |
| `--ik-size` | headline size |

Slots: eyebrow, the three headlines, caption.

## Behaviour
`background-clip: text` with a transparent text fill shows the gradient through the letters. The sunset gradient is double width and slides via `background-position`. Browsers without clip support fall back to the solid `color` set beside it. Reduced motion stops the slide.

## Accessibility
Text stays real text. Gradient stops are all light on a dark panel, above 4.5:1 everywhere. Keep that when you change stops.

## Remix ideas
- A gold-foil gradient with a thin dark outline for a trophy page.
- A pastel pink-to-lilac fill for a kawaii profile name.
- A forest greens gradient with a hand-lettered serif for a nature journal.
