# Third-scale phone page
A layout lab that shows what a starting zoom of one third does to a whole page on a phone, with a phone frame, a toggle, a pinch slider and the meta tag to copy.

## What it is
Some sites set the viewport's initial scale to about 0.33, so a phone lays the page out at roughly three times its screen width and then shrinks it to fit: a tiny but complete desktop page. This component demonstrates the effect honestly. The phone shows a small gardening homepage; the switch flips between normal and shrunk, and the slider lets you "pinch" anywhere in between while the cards re-flow from one column to three.

## Seen on
A viewport initial-scale of 0.33 that shrinks the whole page on phones, as seen on [twelvemen.neocities.org](https://twelvemen.neocities.org/). This is an original rebuild of the idea as a visual demonstration, not a copy of any page.

## Anatomy
- `.ik-third-scale-phone-page` - root; `data-ik-scale` starting scale, `--ik-scale` current scale
- `__phone`, `__speaker`, `__screen` - the phone frame
- `__page` - the sample site, laid out at `100% / scale` wide and transformed back down; parts `__masthead`, `__menu`, `__cards`, `__card`, `__pagefoot`
- `__panel` with `__switch`, `__opt`, `__slider`, `__code`, `__tip` - controls and the meta tag text

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | text fonts |
| `--ik-ink` | text and outlines |
| `--ik-desk` | lab card colour |
| `--ik-phone`, `--ik-phone-edge` | phone body |
| `--ik-leaf`, `--ik-petal` | sample site's colours |
| `--ik-page-bg` | sample site background |
| `--ik-scale` | current scale (set by the script) |

Slots: the whole sample page inside `__page`, which can be replaced with your own markup.

## Behaviour
The script writes `--ik-scale`, updates the readout, the displayed meta tag and the "layout width" figure, and highlights the matching preset. Nothing is stored. No animation.

## Accessibility
All controls are real buttons or a range input with visible focus. The sample page text becomes very small when shrunk: that is the point of the demo, and a good reason not to use this trick on a real site (users cannot read it without zooming).

## Remix ideas
- A "poster" site that is meant to be seen tiny: one huge pixel-art scene and a few hidden links.
- A before and after pair of phones side by side.
- Replace the garden page with your own homepage snapshot for a "how my site looks on a phone" page.
