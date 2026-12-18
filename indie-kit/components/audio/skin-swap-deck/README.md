# Skin-swap deck
A two-window desktop-style player (deck and playlist, thirteen tracks) with a live spectrum and a skin button that swaps between three complete looks.

## What it is
The sort of skinned desktop player some sites embed near the bottom of a page: a small deck window with a time display, scrolling title, spectrum, seek bar, transport keys, volume and balance, plus a separate playlist window. A skin button re-dresses both windows (moss, bubblegum or chrome) without touching the layout. All thirteen songs are short original chiptune loops made live with WebAudio.

## Seen on
[midifreak.online](https://midifreak.online/) starts a skinned desktop-style player inline near the bottom of the page, with about thirteen tracks and a custom skin file. Ours is an original rebuild of the idea, with our own skins and invented songs, and it does not use that player or its code.

## Anatomy
- `.ik-skin-swap-deck` - root; `data-ik-skin` names the active skin
- `__main` window: `__title`, `__skinbtn`, `__screen` (`__lcd` with `__time`, `__marquee`, `__tech`, and the `__spec` canvas), `__seek`, `__keys` and `__key`, `__sliders` (`__vol`, `__pan`)
- `__lister` window: `__title`, `__total`, `__list` and `__row` (`--on` for the current song)

## Customise
| Token | Controls |
|---|---|
| `--ik-frame`, `--ik-frame-hi`, `--ik-frame-lo` | window frame and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-fg` | title bar stripes and text |
| `--ik-lcd`, `--ik-lcd-fg` | display and spectrum |
| `--ik-key`, `--ik-key-fg`, `--ik-accent` | buttons and sliders |
| `--ik-list`, `--ik-list-fg`, `--ik-list-sel` | playlist |
| `--ik-font` | font |

A skin is just a block of these tokens: copy a `.ik-skin-swap-deck[data-ik-skin="..."]` rule, change the values, and add its name to the `SKINS` list in `script.js`. Playlist rows take `data-seed`, `data-bpm`, `data-mode` (`maj` or `min`), `data-root` (0 to 11) and `data-wave`.

## Behaviour
Nothing plays until a key is pressed. A scheduler plays melody, bass and hat per song, moves on at the end (shuffle and repeat work), and seeking jumps within the song. Pause suspends the audio clock. Volume and balance use real gain and stereo pan nodes. The chosen skin is remembered in `localStorage` under `ik:skin-swap-deck`. The spectrum draws only while playing and the tab is visible. To use real audio, swap the scheduler for an `<audio>` element and its `src`.

## Accessibility
Buttons and range inputs are native; playlist rows are focusable and respond to Enter and Space; the current title is a polite live region. With reduced motion the title does not scroll and the spectrum refreshes five times a second instead of every frame.

## Remix ideas
- A brushed-metal skin with orange LEDs, and one that looks like a lunch box.
- A mini mode that shows only the title bar and transport keys.
- Let visitors drop in their own colours for a custom skin.
