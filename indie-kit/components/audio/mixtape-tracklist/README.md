# Mixtape track list
A handwritten J-card track list with Side A and B, clickable titles and a cassette that turns.

## What it is
The paper insert from a homemade tape, on ruled paper with a striped spine and a red-pen title. Click a title and an invented tune plays; the cassette beside it turns its reels. Previous, play/pause, next and volume work like a small deck.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [fauux.neocities.org](https://fauux.neocities.org/tracklist.html) - Plain list of themed italic section labels with artist - track lines linked outward.
- [lainzine.org](https://lainzine.org/) - Mixtape image linking to outside track site and PDF thumbnail.

## Anatomy
- `.ik-mixtape-tracklist` - root
- `__jcard` with `__spine` and `__paper` - the insert; `__title`, `__for`, `__tabs` (`__tab`), `__tracks` (`__track`, `__num`, `__name`, `__time`), `__scrawl`
- `__deck` - `__tape` (`__label`, `__window`, `__reel`), `__now`, `__buttons` (`__btn`), `__vol` (`__slider`)

## Customise
| Token | Controls |
|---|---|
| `--ik-hand`, `--ik-mono` | handwriting and small-print type |
| `--ik-paper`, `--ik-ink`, `--ik-ink-red` | paper and pens |
| `--ik-stripe`, `--ik-stripe-2` | spine stripes |
| `--ik-case`, `--ik-case-light` | cassette and buttons |
| `--ik-hl` | highlighter on the playing title |
| `--ik-reel-time` | reel turn time |

Slots: title, dedication, p.s. note, and the `TRACKS` table in `script.js`. To use real audio, give each track a file and swap `start()` for an audio element's `play()`.

## Behaviour
The AudioContext starts on the first click. Each track is a looping synthesized melody built from its seed, scale, tempo and waveform. Switching sides only changes the list; selecting a title starts it. Playback pauses when the tab is hidden. Nothing is stored. Reduced motion stops the reels.

## Accessibility
Real buttons, `aria-current` on the active title, `aria-pressed` tabs, a polite status line and visible focus rings. Handwriting is large and high contrast.

## Remix ideas
- A glitter-gel-pen version on black paper for a goth page.
- A zine-style photocopied card with cut-out lettering.
- A one-side kawaii tape with sticker stars beside each title.
