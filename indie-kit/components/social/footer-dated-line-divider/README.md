# Footer dated line with divider
A site footer with an animated vine divider, a tiny beating heart icon and a "last updated" date that also says how long ago it was.

## What it is
The humblest bit of a personal site, done with care: a crawling vine-and-flower divider drawn in CSS gradients, then one line with a pixel heart, the update date and "(N days ago)" worked out from the date in the markup. A small button pauses the divider for anyone who wants stillness. The demo sits it under a garden diary page.

## Seen on
Inspired by the dated footer line with a tiny icon and an animated divider image on [incessantpain.neocities.org](https://incessantpain.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-footer-dated-line-divider` - the `footer` root (class `is-paused` when stilled); `data-ik-date` holds the update date
- `__rule` - the animated divider
- `__line` - the text line with `__icon` (inline SVG), `__date` (a `time` element) and `__ago`
- `__sub` - a small sign-off line with the `__top` back-to-top link
- `__pause` - the pause button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-ink`, `--ik-bg` | text and footer background |
| `--ik-vine`, `--ik-leaf`, `--ik-flower` | divider colours |
| `--ik-icon` | the heart |
| `--ik-scroll-time` | how long one crawl takes |

Slots: the visible date text, `data-ik-date` (ISO date), the "last updated" wording, the icon, and the sign-off line with its back-to-top link.

## Behaviour
The script computes the age from `data-ik-date` ("today", "yesterday", "N days ago", then months) and wires the pause button, which toggles `is-paused` and `aria-pressed`. Nothing is stored. With reduced motion the divider and heart are still, and the page starts in the paused state.

## Accessibility
The date is a `time` element; the divider and icon are decorative. The pause button has a clear pressed state and focus ring. Nothing flashes.

## Remix ideas
- A starfield divider that twinkles, for a space-themed site.
- Pixel flames licking along the footer for a spooky page.
- A film-strip divider with the date as a handwritten caption.
