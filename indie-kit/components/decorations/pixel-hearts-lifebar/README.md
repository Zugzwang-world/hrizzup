# Pixel hearts life bar
A game-style row of pixel hearts, each drawn with box-shadows, with half hearts, hurt, heal and reset buttons.

## What it is
The health bar from an old action game, rebuilt as a page decoration: a dark HUD panel with hearts that can be full, half or empty. Works as a mood meter, a "lives" counter or a rating row. At the last heart the remaining heart beats.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pixel-hearts-lifebar` - root HUD panel; `data-ik-max`, `data-ik-value`
- `__game`, `__title`, `__status` - small text lines
- `__hearts` - the dark well the script fills with hearts
- `__slot` - one button per heart; `__heart` with `--full`, `--half` or `--empty` is the box-shadow artwork
- `__buttons`, `__btn` - the demo controls; `--ouch` is the red one

## Customise
| Token | Controls |
|---|---|
| `--ik-px` | size of one art pixel (the whole heart is 9 x 8 of them) |
| `--ik-heart`, `--ik-heart-dark`, `--ik-shine`, `--ik-outline` | full heart colours |
| `--ik-empty`, `--ik-empty-dark` | empty heart colours |
| `--ik-panel`, `--ik-panel-edge`, `--ik-ink`, `--ik-font` | HUD frame and text |
| `--ik-beat-time` | heartbeat speed at low health |

Slots: texts, `data-ik-max` (hearts) and `data-ik-value` (start, counted in half hearts).

## Behaviour
Value is stored in half hearts. Hurt takes one half, cake gives a whole heart, Reset returns to the start value, and pressing a heart sets the bar to that heart (press again for a half). At zero the status shows a game-over line. Nothing is stored between visits. With reduced motion there is no bump or beat.

## Accessibility
The bar has an `aria-label` that is rewritten on every change, the status line is a polite live region, and every control is a real button with a visible focus ring.

## Remix ideas
- Pink and white star ratings for a review page, with the same half-step logic.
- Green potion flasks for a magic meter.
- A gothic bleeding-candle version in black and purple for a spooky blog.
