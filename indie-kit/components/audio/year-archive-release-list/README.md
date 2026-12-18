# Year archive release list
A single-column release archive under outlined year headings, each release with a flip-over cover, blurb, little inline player and listen/download links.

## What it is
A discography page that is just a long, calm list: year headings, then each release with its cover, title, date line and blurb, a player right there on the page, and two short lists of links (listen, get it). Our twist: the cover flips over to show the tracklist.

## Seen on
- [14-4ml.net](https://14-4ml.net/music): a single-column release archive grouped by year, each release with cover, title, date, blurb, a native audio player and listen/download link lists. Ours is an original rebuild of the idea, with invented releases and our own code.

## Anatomy
- `.ik-year-archive-release-list` - root and tokens
- `__year`, `__yearhead` - a year group and its outlined heading
- `__rel` - one release
- `__cover` with `__face--front` (art, set by `data-art`) and `__face--back` (tracklist)
- `__info`, `__title`, `__date`, `__blurb`
- `__audio` with `__btn`, `__bar`, `__time` - the inline player
- `__links` - listen and download links

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-rule` | page, text, borders |
| `--ik-link` | links |
| `--ik-accent` | player fill, focus |
| `--ik-cover` | cover size |
| `--ik-font`, `--ik-sans` | fonts |
| `--ik-flip-time` | flip speed |

Slots: everything in the markup; the `TUNES` array in `script.js` gives each release its melody. To use real files, swap the synth for an `<audio>` element per release.

## Behaviour
Play synthesizes the release's loop with WebAudio; starting one pauses any other. The bar and time update every 200 ms only while playing. Flipping the cover toggles `aria-pressed`. Nothing is stored. Reduced motion removes the flip animation.

## Accessibility
Native buttons and links, labelled progress bars, visible focus, AA contrast. Nothing autoplays.

## Remix ideas
- Vinyl sleeves that slide out of a shelf instead of flipping.
- Dark mode with neon outlines for the year headings.
- A compact table view with sortable columns.
