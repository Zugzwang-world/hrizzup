# Now playing card
A "what I'm listening to" card with sunset album art, a live equaliser, like and skip.

## What it is
The little sidebar widget that tells visitors what is on your speakers. Click the album art to play: a pink-and-cyan equaliser dances to the real signal, the status flips to "now playing", and you can like or skip the song. The look is dreamy vaporwave: a tiny window with a gradient title bar, an italic serif title and a sunset-over-a-grid cover drawn in CSS. Songs are short synthesised loops.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/home.html) - 'latest release. . .' block with album cover, linked title and a 'listen on Bandcamp' link.
- [bungles.net](https://bungles.net/) - Now playing widget that loads data.
- [fairygore.neocities.org](https://fairygore.neocities.org/) - A box showing a favourite track, artist and year.
- [foggybear42.site](https://foggybear42.site/home) - Small now-playing widget with cover thumbnail, linked track title and a pause icon; background MP3 linked at the top.
- [ginder.neocities.org](https://ginder.neocities.org/) - Now Playing block with track, artist and mp3 link.
- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - Listening block with Last.fm placeholder.

## Anatomy
- `.ik-now-playing-card` - root; `data-ik-tracks` picks tunes (0 to 7), `data-ik-bars` sets the bar count (default 14)
- `__titlebar` - `__caption` and `__dots`
- `__main` - `__art` (button with `__sun`, `__grid`, `__glyph`) and `__text` (`__status`, `__title`, `__artist`)
- `__eq` - `__bar` spans added by the script
- `__foot` - `__like`, `__skip`, `__count`
- `--on` modifier while playing

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | headline and small-text type |
| `--ik-pink`, `--ik-cyan`, `--ik-mint`, `--ik-violet`, `--ik-cream` | the palette |
| `--ik-card` | card background |
| `--ik-size` | overall scale: the card is sized in `em`, so one value grows or shrinks it |

Slots: caption, footer line, `data-ik-tracks`, `TUNES` names. For a static "last heard" card, remove the buttons and just set the title and artist text.

To use a real file, remove the engine and wire the art button to an `Audio` element.

## Behaviour
Clicking the art creates the WebAudio context and toggles playback. The bars follow the live frequency analyser, resting at a low height when paused. Likes are stored per track in `localStorage` under `ik:now-playing-card`. With reduced motion the bars update about four times a second, ease off, and the status dot stops blinking.

## Accessibility
The art is a real button whose label switches between Play and Pause; like has `aria-pressed`; the equaliser is decorative and hidden. Colours keep strong contrast on the dark card.

## Remix ideas
- A cosy cottagecore teacup card with a hand-lettered title and steam instead of bars.
- A terminal one-liner: `> now playing: ...` with a block cursor and ASCII bars.
- A sticker-style card pinned to a corkboard with a washi tape strip.
