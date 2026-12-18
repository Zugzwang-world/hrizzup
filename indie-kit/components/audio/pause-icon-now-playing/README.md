# Pause icon now playing
A small diary-sidebar card with a drawn cover thumbnail, linked track title and a round play/pause button, beside a saveable background-track link.

## What it is
The tiniest kind of music widget: cover, "now playing", a linked title and one big button that shows a pause icon while it plays. The demo page also carries the other half of the pattern, a plain link to the background track at the very top so visitors can save it.

## Seen on
- [foggybear42.site](https://foggybear42.site/home): a small now-playing widget with a cover thumbnail, linked title and a pause icon, plus the background MP3 linked at the top. Ours is an original rebuild of the idea, in our own pastel art.

## Anatomy
- `.ik-pause-icon-now-playing` - root, with `data-state="paused|playing"`
- `__cover` (`__sun`, `__cup`) - the drawn thumbnail
- `__meta`, `__label`, `__title`, `__artist`, `__eq` - text and a tiny meter
- `__btn`, `__icon` - the round button and its CSS play or pause shape

## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-border`, `--ik-ink` | card colours |
| `--ik-link` | links |
| `--ik-btn`, `--ik-btn-ink` | button |
| `--ik-sun`, `--ik-cup`, `--ik-sky` | thumbnail art |
| `--ik-font` | font |
| `--ik-bob-time` | motion speed |

Slots: title, artist, label, the melody in `script.js`.

## Behaviour
Click toggles a synthesized WebAudio loop; the `data-state` attribute drives the icon, the meter and the bobbing cover. Nothing is stored. Reduced motion freezes the meter and the bob.

## Accessibility
One real button with a changing accessible name, a labelled cover, visible focus, AA contrast.

## Remix ideas
- A pixel-art cassette thumbnail with a spinning reel.
- A monochrome terminal line: `> now playing: ...  [||]`.
- A sticker-sheet version with the card tilted and taped to the page.
