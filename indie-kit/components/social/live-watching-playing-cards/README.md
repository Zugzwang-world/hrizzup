# Live watching and playing cards
Two cards that load in with shimmering placeholders: a cinema-ticket 'now watching' from a film log and a handheld-screen 'now playing' from a game library.

## What it is
The "currently" corner of a home page, wired the way people wire it to their film and game accounts: it shows placeholders, then fills in the title, details and a short note. A Refresh button fetches again and a small line says how fresh it is.

## Seen on
[howsoonisnow.org](https://howsoonisnow.org/): a home-page pair showing what the owner watches (from a film-log service) and plays (from a game service), loading live. Ours is an original rebuild of the idea, with invented titles and our own art; it uses no network.

## Anatomy
- `.ik-live-watching-playing-cards` - root, `data-ik-delay` sets the fake loading time; `--live` modifier when loaded
- `__head` (`__title`, `__sync` with `__dot` and `__synctext`, `__refresh`)
- `__cards` of `__card` (`--watch`, `--play`) each with `__kind`, `__src`, `__poster` (`__art`), `__info` (`__name`, `__meta`, `__stars` or `__bar`/`__fill`, `__note`), `__skel` placeholders
- `__foot` - demo note

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-muted` | card colours |
| `--ik-ticket` | ticket gold |
| `--ik-screen`, `--ik-screen-ink` | handheld screen |
| `--ik-live` | live dot |
| `--ik-line` | borders |
| `--ik-heading-font`, `--ik-font` | fonts |
| `--ik-shimmer-time` | placeholder shimmer (1s to 3s) |

Slots: the `WATCH` and `PLAY` arrays (name, meta, stars or percent, note, three art colours) and the source labels.

## Behaviour
On load, and on Refresh, the cards go to shimmering placeholders, then fill in after `data-ik-delay` milliseconds with the next sample in each list, and a "synced Ns ago" line counts up. To go real, replace the timer in `load()` with a fetch to your own endpoint and pass its result to `fill()`. Nothing is stored. With reduced motion the data appears at once and shimmer and pulse stop.

## Accessibility
`aria-busy` on each card while loading, a status line, star ratings with a text label, disabled Refresh while loading, visible focus, dark text on light cards.

## Remix ideas
- A glass-and-neon dashboard with three cards (watching, playing, listening).
- A sticky-note version with handwritten titles and torn edges.
- A terminal block printing `watching:` and `playing:` lines with a blinking cursor while it loads.
