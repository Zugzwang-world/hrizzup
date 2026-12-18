# Brick-breaker paddle
A brick-breaker on a canvas with a vaporwave sunset: bounce the ball off your paddle and clear every brick.

## What it is
Move the paddle with the mouse, a finger or the arrow keys, launch the ball with Space or a click and smash six rows of candy-coloured bricks. Where the ball meets the paddle decides its angle; each cleared board is a faster level; three lives; best score saved.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-breakout-paddle` - root; `data-ik-lives`
- `__titlebar` with `__name` and `__hud` (`__score`, `__lives`, `__best`)
- `__screen` (focusable) with `__canvas` and `__overlay` (`__msg`, `__start`)
- `__touch` with two `__nudge` buttons, shown on touch devices; `__hint` live line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-frame`, `--ik-frame-dark` | window bevel |
| `--ik-sky-top`, `--ik-sky-bottom` | sky gradient in the playfield |
| `--ik-sun` | sun disc |
| `--ik-ball`, `--ik-paddle` | ball and paddle |
| `--ik-brick-a`, `--ik-brick-b`, `--ik-brick-c` | first three brick row colours |
| `--ik-ink` | text colour |

Slots: title, lives attribute, overlay messages.

## Behaviour
A `requestAnimationFrame` loop runs only after the first press of Launch and stops while the tab is hidden. Best score saved as `ik:breakout-paddle`. Under reduced motion the brick sparks are skipped; the ball itself must still move, as it is the game.

## Accessibility
The playfield is focusable and has a text description; keyboard play uses arrows and Space; start and touch buttons are real buttons; score and lives are plain text and the hint line is live.

## Remix ideas
- Candy-shop bricks with jellybean balls on a pastel pink court.
- Deep-space station with metallic plates and a laser paddle.
- Bricks that reveal a pixel picture as you clear them.
