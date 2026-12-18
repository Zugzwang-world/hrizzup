# Video highlights shelf
A wooden shelf of highlighted videos, each with a drawn playable frame, scrubber, title, date and small platform icon links.

## What it is
A "best clips" box for a personal site. Every card has a picture area that really plays (a short animated scene), a seek bar, a title and date, and tiny coloured icons that link to the platforms where the full video lives. Only one clip plays at a time.

## Seen on
- [thenitpickycat.neocities.org](https://thenitpickycat.neocities.org/): highlighted videos each with a title, a date, platform icon links and a built-in video element.

Ours is an original rebuild of the idea, in our own code and art. There are no video files here, so each frame is a scene driven by a progress value.

## Anatomy
- `.ik-video-highlights-shelf` - root; `__head` has `__title` and `__sub`
- `__row` - responsive grid of `__clip` cards (`data-ik-duration` in seconds)
- per clip: `__screen` (with a `--ball`, `--dough` or `--sun` scene), `__play`, `__ctl` (`__seek`, `__time`), `__name`, `__meta` with `<time>` and `__links` / `__ico`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-board`, `--ik-board-dark` | shelf wood |
| `--ik-card` | clip card |
| `--ik-ink` | text |
| `--ik-neon` | heading glow and focus ring |
| `--ik-a`, `--ik-b`, `--ik-c` | platform icon colours |

Slots: titles, dates, durations, scenes, icon links. To use a real file, replace `__screen` with `<video controls src="clip.mp4" poster="poster.jpg">` and drop the play button, seek bar and time label for that card.

## Behaviour
Play runs a timer that sets the clip's `--ik-p` property from 0 to 1; scene CSS reads it. Dragging the seek bar jumps the scene. Starting one clip pauses the others. With reduced motion the scene updates four times a second. Nothing is stored.

## Accessibility
Buttons and the range input are native and keyboard-operable, the play button's name changes with state, the scenes have text descriptions, icon links carry full labels.

## Remix ideas
- A VHS-tape shelf: each card a cassette sleeve with a handwritten spine label.
- A dark streaming-site grid with hover previews and a red progress line.
- A drive-in cinema screen with the three clips as a double bill poster.
