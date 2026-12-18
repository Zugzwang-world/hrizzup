# Corner music toggle
A pixel speaker button pinned to a page corner for background music that never autoplays.

## What it is
The polite way to give a personal page a soundtrack: a small chunky speaker in the corner, silent until tapped. A slow original arpeggio ("Moth Hour") loops through WebAudio. Hover or focus the button to reveal a volume slider.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ichomancer.com](https://ichomancer.com/) - 'Start with music playing?' prompt with ENTER button before the site loads.
- [dimden.neocities.org](https://dimden.neocities.org/) - Mute control in bottom bar; music line shows checking then song and artist.
- [fuchi.neocities.org](https://fuchi.neocities.org/) - CD icon linking to an externally hosted mp3; page warns about autoplay.
- [gify.pet](https://gify.pet/) - Footer audio link.
- [hbaguette.neocities.org](https://hbaguette.neocities.org/) - Toggle Music control at the top of the page.
- [jeith.com](https://jeith.com/) - Background music as link, autoplay planned.

## Anatomy
- `.ik-bgm-toggle-corner` - root, absolutely positioned in the nearest positioned parent
- `__tip` - the caption above the button
- `__panel` - holds `__vol` (with `__slider`) and `__button`
- `__icon` - inline SVG speaker, with `__wave` arcs and a `__mute` cross

## Customise
| Token | Controls |
|---|---|
| `--ik-button-bg`, `--ik-button-light`, `--ik-button-dark` | button face and bevel |
| `--ik-icon` | speaker colour |
| `--ik-tip-bg`, `--ik-tip-text`, `--ik-font` | tooltip |
| `--ik-inset`, `--ik-size` | placement and size |
| `--ik-pulse` | length of the invitation pulse |

Slots: tooltip words, `data-ik-corner` (`left` or `right`), `data-ik-volume` (0 to 1).

## Behaviour
Nothing happens until the first click, which creates the AudioContext. Toggling fades the sound in or out. Volume and the last on/off state are saved in `localStorage` under `ik:bgm-toggle-corner`; the saved state only changes the tooltip wording, so the music still waits for a click. The sound pauses while the tab is hidden. Under reduced motion the pulse and the waves stay still. To use a real file, replace the scheduler with an audio element and call `play()` and `pause()`.

## Accessibility
A single `<button>` with `aria-pressed`, a visible focus ring and a described tooltip. The volume slider has a hidden text label. Nothing flashes.

## Remix ideas
- A glossy Y2K orb in the top-left corner with a glowing ring while playing.
- A cassette-shaped toggle that spins its reels instead of showing waves.
- A tiny ghost icon that blinks one eye when the music is on, for a spooky page.
