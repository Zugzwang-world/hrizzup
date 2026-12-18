# News posts with dated header bars
A newest-first news list with bold date-and-headline bars, subtitles and little drawn pictures.

## What it is
The classic "news" column of a small shop or fan site: each entry is an article under a colourful bar that names the date and the headline, followed by a subtitle and a picture. Posts beyond the first three wait behind "Show older news"; a pill toggle flips the order.

## Seen on
- [silvallyplushie.neocities.org](https://silvallyplushie.neocities.org/) - news posts listed newest first with bold dated headers, subtitles and images. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-news-post-dated-bars` - root (`data-ik-shown`)
- `__top`, `__title`, `__sort`, `__sortbtn` - heading and order toggle
- `__list` and `__post` (`data-ik-date`) - the articles
- `__bar` with `time` and `__head` - the dated header bar
- `__row`, `__pic` (CSS drawing, variants `--hog`, `--moon`, `--thread`), `__copy`, `__sub`
- `__more`, `__morebtn` - reveal older posts

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink`, `--ik-line` | surface, text and outlines |
| `--ik-bar`, `--ik-bar-text`, `--ik-date-bg` | header bars and date tab |
| `--ik-pic-a`, `--ik-pic-b` | picture colours |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-pic-size` | picture width |

Slots: add an `article` with a `data-ik-date` in `YYYY-MM-DD` form and the script keeps the order right.

## Behaviour
Sorts articles by their `data-ik-date`, hides all past `data-ik-shown`, and remembers the order in `localStorage` under `ik:news-post-dated-bars`. No animation.

## Accessibility
Each post is an `article` with a `time` element; sort buttons use `aria-pressed`; revealing older posts moves focus to the first newly shown headline.

## Remix ideas
- A newspaper layout with columns and drop caps.
- Dark terminal changelog bars with timestamps.
- Sticker-book version where each date tab is a washi tape strip.
