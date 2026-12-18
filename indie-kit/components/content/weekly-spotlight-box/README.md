# Weekly spotlight box
A comic-panel featured box with a week's date range, a round character portrait and a caption, with arrows to browse past weeks.

## What it is
A "character of the week" corner for a fan site, comic or club page. The date range under the title is worked out from a start date, one week per portrait.

## Seen on
- [numbersstory.com](https://numbersstory.com/): a featured box with a weekly date range, a character icon and caption. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-weekly-spotlight-box` - root, carries `data-ik-start` (a YYYY-MM-DD Monday)
- `__burst` - the NEW! star; `__title`
- `__range`: `__nav` buttons and `__dates`
- `__cards` holds `__card` figures with `__icon` (SVG) and `__cap`
- `__foot` - links

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink` | paper and ink |
| `--ik-accent`, `--ik-accent-2` | title colour, date pill |
| `--ik-dot` | halftone dots |
| `--ik-font`, `--ik-heading-font` | fonts |
| `--ik-icon-size` | portrait size |
| `--ik-flip-time` | pop-in speed |

Slots: `data-ik-start`, portraits, captions.

## Behaviour
Each arrow moves one week and shows that week's character; the date range is recalculated in UTC so it is the same everywhere. Nothing is stored. Reduced motion removes the pop-in.

## Accessibility
Labelled buttons, polite date announcements, text alternatives on portraits.

## Remix ideas
- Pixel-art trading-card frame with stats.
- Gothic "creature of the week" with candle glow.
- Newspaper column with a halftone photo.
