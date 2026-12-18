# Pastel mood and game status
A pastel lavender-and-sky card with a pickable mood face and a drawn game-status badge that flips between online, in a match and away.

## What it is
A two-panel status widget: how I feel (a little CSS face that changes with four moods) and what I'm playing (an SVG badge with a coloured presence dot, game title and play time). The status cycles on a timer to imitate a live status image.

## Seen on
Observed on [cinni.net](https://cinni.net/): a mood display widget in pastel purple and blue plus a live game online-status image. Ours is an original rebuild of the idea, with our own face and an invented game.

## Anatomy
- `.ik-mood-pastel-game-status` - root and tokens (state modifiers `--happy`, `--sleepy`, `--grumpy`, `--starry`, `--away`, `--busy`)
- `__head`, `__title`, `__date` - heading row
- `__mood`, `__face`, `__eyes`, `__mouth`, `__blush`, `__word`, `__picker`, `__pick` - the mood panel
- `__game`, `__badge` (SVG with `__badge-*` and `__dot`), `__line` - the game panel

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-bg-a`, `--ik-bg-b` | card gradient |
| `--ik-ink`, `--ik-border`, `--ik-accent` | text, outlines, highlights |
| `--ik-face` | face fill |
| `--ik-online`, `--ik-away`, `--ik-busy` | presence dot colours |
| `--ik-badge-bg`, `--ik-badge-text` | badge colours |

Slots: title, mood list, game names and states (`STATES` in `script.js`), the footer line, `data-ik-cycle` (seconds between status changes).

## Behaviour
Mood is saved in `localStorage` as `ik:mood-pastel-game-status`. The status badge changes every few seconds (paused in hidden tabs and with reduced motion); a real site would load an image or API reply. Reduced motion stops the bobbing and pulsing.

## Accessibility
Mood buttons use `aria-pressed`, the mood word is a polite live region, and the badge has an accessible label. The SVG text keeps high contrast on its dark plate.

## Remix ideas
- Pixel-art avatar and a retro console badge.
- Black-and-neon cyber version with a scanline badge.
- A cosy cottagecore "what I'm doing" chalkboard.
