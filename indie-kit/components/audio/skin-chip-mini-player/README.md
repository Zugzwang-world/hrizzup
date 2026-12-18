# Skin chip mini player
A compact retro desk-player with a scrolling LCD, equaliser bars, a four-song playlist and chips that swap the whole skin.

## What it is
A small player in the spirit of old desktop jukeboxes: time readout, title ticker, bouncing bars, transport buttons, volume and a playlist. Four colour "skins" are chosen by chips under the playlist and change every colour at once. Songs "take a moment to arrive" with a barber-pole loading bar, as the note in the title bar warns.

## Seen on
[tofokyo.com](https://tofokyo.com/): a skinnable desktop-style music player with songs, working on desktop and mobile, with a note that songs may take minutes to load. Ours is an original rebuild of the idea with invented tunes and our own skins.

## Anatomy
- `.ik-skin-chip-mini-player` - root; `data-ik-skin` picks the skin
- `__titlebar` (`__brand`, `__grip`, `__loadnote`)
- `__lcd` (`__time`, `__meta` with `__ticker` and `__info`, `__eq`)
- `__progress` - song progress or loading bar
- `__controls` (`__btn`, `__btn--play`, `__vol`)
- `__list` - playlist built from `TRACKS` in the script
- `__skins` (`__chip`) - skin chips

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-lcd-font` | UI and display fonts |
| `--ik-body`, `--ik-body-light`, `--ik-body-dark` | case and bevels |
| `--ik-lcd-bg`, `--ik-lcd-text`, `--ik-lcd-dim` | display |
| `--ik-btn`, `--ik-btn-text` | buttons |
| `--ik-title-text` | title bar and labels |
| `--ik-accent` | progress, focus, chosen chip |

Slots: the `TRACKS` array in `script.js` (title, bpm, wave, root pitch, notes) and the skins, each a block of token values under `[data-ik-skin="name"]`; add a chip with a matching `data-ik-chip`.

## Behaviour
Play shows a short loading bar, then a WebAudio tune loops with bar-chart motion; previous, next and the playlist change track (keeping play state); stop and pause reset the clock; volume is live. The chosen skin is remembered in `localStorage` (`ik:skin-chip-mini-player:skin`). Audio pauses when the tab is hidden. Reduced motion stops the ticker scroll, barber pole and bar bouncing. To use real files, swap `pump()` for an `<audio>` element's `src`.

## Accessibility
All controls are real buttons with labels; the progress is a `progressbar`; volume is a range input; chips use `aria-pressed`; the playlist marks the current track. Sound starts only after a press.

## Remix ideas
- A glittery pink skin with star-shaped bars and a heart play button.
- A wood-grain hi-fi skin with needle meters instead of bars.
- A tiny one-line version that is only the ticker, time and a play button.
