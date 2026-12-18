# Mini bar player
A compact one-row player: play/pause, scrolling title, seek bar, time and next.

## What it is
The little strip people tuck under a blog post or into a sidebar: one button, one title, one line of progress. This one is drawn like a photocopied zine label, with hard offset shadows and a yellow stamp button. The sound is a tiny looping melody synthesised in the browser, so there are no audio files.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/music) - Plain native audio elements inline with each release rather than one global player; nothing autoplays.
- [bluef00t.neocities.org](https://bluef00t.neocities.org/) - Small transparent Bandcamp embed with dark grey background and blue links, single track.
- [displayman.neocities.org](https://displayman.neocities.org/) - Crescendo-style MIDI player box with play, pause and stop icons and a download link.
- [foolsparadise.neocities.org](https://foolsparadise.neocities.org/) - Featured-song YouTube embed with album art and previous-songs list.
- [ghostingpen.net](https://ghostingpen.net/) - Compact player with timestamp, previous, play, next and volume.
- [ginacities.com](https://ginacities.com/) - Now playing line, prev/play/next/repeat, time and volume.

## Anatomy
- `.ik-player-mini-bar` - root; `data-ik-tracks` lists tune numbers (0 to 7) from the built-in demo set
- `__play` and `__next` - the two buttons
- `__info` - holds `__label` ("now spinning") and `__window` with the `__title` that scrolls when too long
- `__seek` - range input used as progress bar and scrubber
- `__time` - elapsed time
- modifiers `--playing` and `--long` are set by the script

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-paper` | bar and next-button background |
| `--ik-ink` | borders, text, hard shadow |
| `--ik-accent` | play button and seek thumb |
| `--ik-accent-2` | filled part of the progress bar, focus ring |
| `--ik-muted` | small label text |
| `--ik-shadow` | the offset shadow |
| `--ik-height` | minimum bar height |
| `--ik-marquee-speed` | title scroll time |

Slots: the label text, `data-ik-tracks`, and the track names (in the `TUNES` list at the top of the script).

To use a real file, remove the engine block in `script.js`, create `new Audio('your.mp3')` and map `play()`, `pause()`, `currentTime` and `duration` onto the same buttons and seek bar.

## Behaviour
Nothing makes a sound until the first press of play, when a WebAudio context is created and a short melody (oscillators with gain envelopes) loops. Pause suspends the context. The seek bar jumps the melody to that point. Next cycles the tracks. Nothing is stored. With reduced motion the title no longer scrolls and is trimmed with an ellipsis.

## Accessibility
Real buttons with changing labels; the seek bar is a native range input with a spoken time value. Visible dashed focus rings. No flashing.

## Remix ideas
- A glossy web 2.0 pill with a blue gel button and a reflection stripe.
- A terminal strip: green text, a block cursor for the thumb, `[>]` for play.
- A sticky bottom-of-page bar with a tiny spinning vinyl icon in place of the label.
