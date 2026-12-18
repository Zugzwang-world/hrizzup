# Pod playlist with thumbnails
A black-and-silver pocket player with an LCD and button wheel beside a twenty-song playlist box with thumbnails, Listen buttons and watch links.

## What it is
A tracklist for a personal site, dressed as a pocket music player. The left side is a small player with an LCD (title, artist, progress, time) and a wheel of buttons. The right side is the playlist: twenty rows with a thumbnail drawn in CSS, title, artist, length, a Listen button and a "watch" link where a real site would link to a video. Every song is a short original loop synthesized live, so nothing is downloaded.

## Seen on
[combatbaby.neocities.org](https://combatbaby.neocities.org/) has a pocket-player-styled playlist box with about twenty tracks, thumbnails and listen buttons that link out to video. Ours is an original rebuild of the idea, with invented songs and our own art.

## Anatomy
- `.ik-pod-playlist-thumbs` - root
- `__pod` - the player: `__lcd` (`__bar`, `__count`, `__title`, `__artist`, `__prog`, `__times`), `__wheel` with `__key` buttons and the `__hub`, `__vol`
- `__box`, `__h`, `__list` - the playlist
- `__row` - one song (with `data-seed`, `data-bpm`, `data-mode`, `data-root`), made of `__thumb`, `__meta` (`__t`, `__a`), `__dur`, `__listen` and `__watch`; `--on` marks the current one

## Customise
| Token | Controls |
|---|---|
| `--ik-shell`, `--ik-shell-hi` | player body |
| `--ik-silver` | trim and wheel |
| `--ik-lcd`, `--ik-lcd-ink` | screen colours |
| `--ik-accent` | hub and current row |
| `--ik-paper`, `--ik-ink`, `--ik-line` | playlist box |
| `--ik-font`, `--ik-lcd-font` | fonts |

Slots: add a row with a title, artist and the `data-*` numbers: `data-seed` makes a different melody, `data-bpm` the speed, `data-mode` is `maj` or `min`, `data-root` is the key (0 to 11).

## Behaviour
Nothing plays until a Listen or play button is pressed. A small scheduler plays a looping melody, bass and hi-hat with WebAudio, moves on to the next song when one ends, and shows the position on the LCD. Pause suspends the audio clock so the song resumes exactly where it stopped. The wheel changes song and volume. Nothing is stored. To use real audio, replace the synth with an `<audio>` element per row and point its `src` at your file; the Watch link would then go to the video page.

## Accessibility
Real buttons and links with names that include the song title, a polite live title, a progress bar with values. Sound is opt-in. There is no flashing and little motion, so reduced motion needs no change beyond the progress bar having no transition.

## Remix ideas
- Pastel candy plastic with heart-shaped wheel buttons for a kawaii mixtape.
- A cassette-label playlist with handwritten titles and tape-reel thumbnails.
- Add a shuffle key in the wheel and a "now playing" marquee.
