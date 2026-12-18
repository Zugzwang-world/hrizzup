# Pastel bracket diary feed with record player
A soft pastel diary home: bracketed titles, a feed with cycling pixel icons, tooltip icon nav, a souvenir click widget, LED counter and a working record player.

## What it is
A starter for a dreamy diary site where the home page is a long, loved update feed. Titles sit in decorative brackets, each entry gets a pixel icon that cycles through four little drawings, and the footer holds a counter and a record player that really plays two original tunes after you press play.

## Seen on
[cloverbell.neocities.org](https://cloverbell.neocities.org): borrows its structure and mood, a bracketed title, an update feed with cycling icons, a tooltip icon nav, a souvenir widget, a counter and a record player. Art and words are all new.

## Anatomy
- `__header` - bracket-decorated title (`decorated-unicode-headings`)
- `__nav` - eight round icon links with tooltips (`icon-button-nav`)
- `__updates` - the dated feed with pixel icons (`changelog-update-log`, `pixel-icons-set`)
- `__souvenir` - click-for-a-souvenir widget (`souvenir-click-widget`)
- `__decor` - three small decor buttons
- `__counter` - green LED visitor counter (`hit-counter-led`)
- `__player` - the record player with timer and controls (`player-vinyl-turntable`)
- `__credit` - closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box background |
| `--ik-text` | body text |
| `--ik-accent` | titles, dates, buttons |
| `--ik-border` | box edges |
| `--ik-mint`, `--ik-lilac` | highlight tints |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: feed entries (add `li`s; reuse the four `symbol` icons), the souvenir list and the track list at the top of `script.js`.

## Behaviour
The souvenir button picks one of six invented keepsakes and counts the distinct ones you collect (`ik:pastel-bracket-feed-record-player:souvenirs`). The record player builds its sound with WebAudio only after you press play: a short looping tune per side, a mm:ss timer, a flip-side button and a volume slider; it pauses when the tab is hidden. To use a real file, replace the WebAudio code with an `audio` element and keep the buttons. Reduced motion stops the spin, the bobbing star and tooltip transitions.

## Accessibility
Icon links have text labels; tooltips appear on focus as well as hover. The timer, track name and souvenir text are polite live regions. Text contrast is at least 4.5:1.

## Remix ideas
- Make it night-time: deep plum page, gold bracket glyphs and a moon record label.
- Swap the pixel icons for tiny plant drawings and call the souvenirs seeds.
- Turn the record player into a cassette deck with spinning reels.
