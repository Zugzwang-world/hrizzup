# Arcade shadow text
Chunky title letters with a stack of stepped colour shadows, like an old arcade cabinet marquee, plus a score table and start button.

## What it is
Many hard `text-shadow` layers, each a couple of pixels further down-right and stepping through four colours, make a faceted extrusion. A dark outline and a floor shadow finish it. One multiplier token, `--ik-depth`, scales the whole stack, so it can be squashed or stretched.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-arcade-shadow-text` - root and tokens
- `__title` - the big stacked title
- `__sub` and `__sub--cool` - a second heading in a cool colour set
- `__scores` - three high-score rows
- `__press` - the start button; `__kicker`, `__credit` - small lines

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | display font |
| `--ik-face` | letter face |
| `--ik-layer-1` to `--ik-layer-4` | the four shadow bands, light to dark |
| `--ik-outline` | stroke and floor shadow |
| `--ik-cool-face`, `--ik-cool-1`, `--ik-cool-2` | the cool heading |
| `--ik-depth` | multiplier for shadow length |

Slots: every line of text. Copy the `text-shadow` list and add more steps for deeper letters.

## Behaviour
The title bobs slowly with CSS. Pressing start sets `--ik-depth` low, then overshoots and settles, so the letters seem to slam into the screen; pressing again resets. Nothing is stored. Reduced motion stops the bob and the blink, and skips the overshoot.

## Accessibility
Plain text, high contrast on the dark backdrop. The button is a real `<button>` with `aria-pressed` and a dashed focus ring. The start button dims about once a second at most; nothing flashes faster.

## Remix ideas
- A pastel candy-shop sign with pink and mint layers over a gingham floor.
- A scoreboard in pixel-grid amber for a bowling alley fan page.
- Gold-and-chrome casino letters with the layers set to a metallic gradient of golds.
