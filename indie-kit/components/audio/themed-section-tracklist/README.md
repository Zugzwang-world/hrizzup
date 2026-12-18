# Themed section tracklist
A handwritten mixtape insert: italic mood headings, artist - track lines linked outward, tick-boxes for heard songs and a tiny hum preview.

## What it is
A recommendation list organised by mood rather than by album. Each italic heading ("for walking home in the rain") groups a few artist - track lines, each of which links out to the artist. We added a tick-box for songs you have heard and a four-second hummed preview.

## Seen on
- [fauux.neocities.org](https://fauux.neocities.org/tracklist.html): a plain list of themed italic section labels with linked artist - track lines. Ours is an original rebuild of the idea, in our own notebook-paper styling.

## Anatomy
- `.ik-themed-section-tracklist` - root, tokens, ruled paper
- `__head`, `__tag`, `__title`, `__note` - insert heading
- `__sec`, `__label`, `__list` - one themed section and its italic label
- `__row` with `__heard` (checkbox), `__link` (the outward link) and `__peek` (preview button)
- `__foot`, `__tally`, `__reset` - heard count and rewind button

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-line`, `--ik-margin` | the ruled page |
| `--ik-ink`, `--ik-pen` | body and title ink |
| `--ik-accent` | section labels, active preview |
| `--ik-tape` | tape strip and buttons |
| `--ik-hand`, `--ik-type` | fonts |
| `--ik-step` | ruled line height |

Slots: title, section labels, track links (set real URLs on the `href`s), `data-n` on each preview button picks its hum.

## Behaviour
Ticks are saved in `localStorage` under `ik:themed-section-tracklist`. A preview synthesizes a short pentatonic hum with WebAudio for four seconds; one at a time. Rewind clears ticks. With reduced motion the active button no longer bobs.

## Accessibility
Native checkboxes, links and buttons with accessible names; heard count announced politely; visible focus rings; AA contrast.

## Remix ideas
- A cassette J-card with a spine label and track numbers in a pixel font.
- Chalkboard menu with coloured chalk section headings.
- Dark terminal list where the preview is a `play` command.
