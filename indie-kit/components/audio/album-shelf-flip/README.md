# Album shelf flip
Five CSS-drawn album sleeves on a shelf that flip over to show playable track lists.

## What it is
A row of invented albums, each cover a different little CSS scene (a tidepool sun, paper cranes, a night bus, mossy static, a candy comet). Tap a sleeve and it turns in 3D to show four song titles. Tap a title to hear a synthesized loop of it; a bar under the shelf shows what is playing.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [14-4ml.net](https://14-4ml.net/music) - Single-column release archive grouped under year headings; each release has a cover, title, date line, blurb and a native audio player plus listen/download…

## Anatomy
- `.ik-album-shelf-flip` - root
- `__title`, `__hint` - heading
- `__row` of `__album` items, each with `__inner`, `__front` (`__art`, `__cap`) and `__back` (`h2`, `__tracks`, `__song`)
- `__album--flipped` - the open sleeve
- `__plank` - the shelf board
- `__bar` - `__now`, `__stop`, `__vol` with `__slider`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-wood`, `--ik-wood-dark`, `--ik-wood-light` | shelf |
| `--ik-ink` | light text on the wall |
| `--ik-sleeve-back`, `--ik-sleeve-ink` | sleeve back |
| `--ik-accent` | highlight on the playing song |
| `--ik-flip` | flip time |

Slots: titles, the `ALBUMS` table in `script.js`, and the `__art--*` classes in `style.css` (add one per cover). For real audio, add a file per track and call an audio element in `play()`.

## Behaviour
Opening one sleeve closes the others. Escape or the "flip back" row closes it. The AudioContext starts on the first song click, and each song loops until another is chosen or the needle is lifted. Playback stops when the tab is hidden. Nothing is stored. Reduced motion removes the flip transition.

## Accessibility
Sleeves are buttons with `aria-expanded`; the face turned away is hidden from focus and readers; songs are real buttons with `aria-current` on the playing one; the status line is polite.

## Remix ideas
- A cardboard crate of 7-inch singles seen from above.
- A glossy CD wall with jewel cases that swing open.
- A spooky shelf of cassettes with handwritten spines.
