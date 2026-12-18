# Felt craft site with news and progress bars
A cosy one-column home for a craft or fan site that shows its unfinished pages honestly.

## What it is
A stitched teal banner, a friendly welcome, news posts with bold dates and little pictures, pixel dividers, and a public "Site Progress" list where every page still being made has a percentage bar and a note. It ends with a back-to-top link and an "older news" button that really expands the archive.

## Seen on
[silvallyplushie.neocities.org](https://silvallyplushie.neocities.org) - borrows its structure and mood (banner, welcome, news posts, progress list with percentages, pixel dividers, back to top, older-news link). An original rebuild with different words and art.

## Anatomy
- `__banner` - mascot, title and subtitle
- `__welcome` - greeting and quick links
- `__divider` - pixel stitch bar, used twice; `divider-pixel-set`
- `__updates` - `__posts` of `__post` articles; `blog-post-list`; `__older-btn` reveals older entries (`prev-next-post-links`)
- `__progress` - `__goals` with `__goal`, `__bar`, `__fill`, `__pct` and notes; `progress-goal-bars`
- `__footer` - `__top` link; `back-to-top-button`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and card backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | rust and teal |
| `--ik-border` | stitch and outline colour |
| `--ik-heading-font`, `--ik-font` | fonts |
| `--ik-fill` | bar fill time (0.4s to 3s) |

Slots: banner words, posts (date, title, subtitle, picture, text), each goal's name, `data-pct` and note.

## Behaviour
Bars fill to each goal's `data-pct` when the page loads; "Restitch the bars" replays them. "See older news" shows or hides the archived posts. Nothing is stored. Reduced motion fills the bars at once.

## Accessibility
Real buttons and links, `role="progressbar"` with labels, `aria-expanded` on the toggle, dates in `time` elements. Dark brown on cream.

## Remix ideas
- Night-sky observatory log: dark navy, star dividers, progress as a "telescope build".
- Bakery blog: gingham paper and a menu-progress list ("sourdough page: 70%").
- Pixel game dev diary with heart-container progress bars.
