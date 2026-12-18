# Artist home with time-of-day themes
Cute artist home page: seven draggable character stickers, four time-of-day themes, falling snow, a poll, character dialogue and a freeze-animation switch.

## What it is
A friendly one-column home page for an illustrator. The seven original characters (Biscuit, Pim, Gourd, Juno, Nib, Clove, Wisp) can be dragged around the top strip, and the whole page recolours to morning, afternoon, sunset or night.

## Seen on
[kiwimeowo.neocities.org](https://kiwimeowo.neocities.org): borrows the structure and mood (a character strip you can drag, time-of-day themes, a navbar shown twice, poll and dialogue boxes). Original rebuild.

## Anatomy
1. `__snow` - falling flakes overlay (falling-snow)
2. `__header` - title and controls: theme select (theme-switcher), freeze button (gif-play-stop-control)
3. `__nav` - fourteen links (navbar-button-row)
4. `__playground` - seven draggable characters (draggable-stickers)
5. `__announce` and `__news` - announcement and news cards
6. `__navrepeat` - the navbar again (navbar-button-row)
7. `__music` - listening card with spinning disc (now-playing-card)
8. `__art` - three drawn thumbnails
9. `__poll` - vote and results (poll-vote-widget)
10. `__talk` - speech bubble with refresh (webmaster-says-box)
11. `__updates`, `__footer` (credits and contact)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and card colours |
| `--ik-text` | text |
| `--ik-accent` | accent |
| `--ik-border` | outlines and hard shadows |
| `--ik-tile-1`, `--ik-tile-2` | art tiles and bubble |
| `--ik-font-head`, `--ik-font-body` | fonts |

The four themes are blocks of the same tokens under `[data-theme="..."]`. Slots: dialogue lines (`LINES` in script.js), poll options, all text.

## Behaviour
Auto theme follows the visitor's clock and re-checks each minute. Dragged positions, theme, snow switch and poll votes are saved in `localStorage` (`ik:artist-daytime-stickers:*`). The freeze switch pauses every animation. With reduced motion, animation starts frozen and snow is hidden.

## Accessibility
Characters are buttons: drag with a pointer or press arrow keys. Poll uses a fieldset and radios; the bubble is a live region. Theme text meets contrast in all four themes.

## Remix ideas
- Moody zine: monochrome ink, paper texture, characters as cut-out photos.
- Pixel pals: replace characters with pixel sprites, themes as console palettes.
- Seasonal: swap time-of-day themes for spring, summer, autumn, winter with matching falling petals or leaves.
