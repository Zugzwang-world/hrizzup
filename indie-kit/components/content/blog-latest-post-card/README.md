# Latest post card
One taped-on notebook card for the newest blog post: date block, title, excerpt and a read-more that opens the rest.

## What it is
A home-page teaser for your newest post. Instead of a list, a single card sits on graph paper with washi tape, ruled lines and a bold date tab. The read-more button opens the remainder in place.

## Seen on
- [linwood.neocities.org](https://linwood.neocities.org/): shows the latest blog post as a card with title, date, excerpt and read-more link. Ours is an original rebuild of the idea, with our own words and art.

## Anatomy
- `.ik-blog-latest-post-card` - root and tokens
- `__kicker` - small label above
- `__card` - the paper, with `__tape`
- `__date` (`__month`, `__day`, `__year`) - date tab
- `__title`, `__meta`, `__excerpt`, `__rest` (hidden until opened)
- `__actions` - `__more` button and `__archive` link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-head-font` | body and label fonts |
| `--ik-paper` | card colour |
| `--ik-ink` | text and outlines |
| `--ik-accent` | button and date underline |
| `--ik-date-bg`, `--ik-date-text` | date tab |
| `--ik-tape` | washi tape |
| `--ik-line` | ruled lines |

Slots: kicker, date, title, tags, excerpt, the rest of the post, archive link.

## Behaviour
Read more toggles the hidden paragraph and swaps the button label. Nothing is stored. Reduced motion removes the fade-in.

## Accessibility
A real button with `aria-expanded` and `aria-controls`; the date is a `time` element; text is dark on pale paper.

## Remix ideas
- A dark-mode terminal card with a blinking prompt before the title.
- A kawaii sticker version with a pastel date bubble and a heart read-more.
- A newspaper column with a drop cap and a thin double rule.
