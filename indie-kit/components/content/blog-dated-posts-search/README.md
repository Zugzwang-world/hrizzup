# Dated posts with search
A vertical, printed-page list of dated posts with titles and short excerpts, plus a live search box that narrows it.

## What it is
A calm archive: date on the left, title and a line or two of excerpt on the right, newest first, on a paper page with a double rule. A small search box filters the list as you type, and says how many posts match.

## Seen on
- [aywren.com](https://aywren.com/): a plain vertical list of dated posts, each with a title and a short excerpt. Ours is an original rebuild of the idea, with our own posts and look.

## Anatomy
- `.ik-blog-dated-posts-search` - root and tokens
- `__head` (`__title`, `__find`, `__input`) - heading and search
- `__count` - result count
- `__list` and `__post` - each post: `__date`, `__ptitle`, `__excerpt`
- `__none` - the no-match message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-sans` | body and label fonts |
| `--ik-paper` | page colour |
| `--ik-ink`, `--ik-muted` | text and excerpt colours |
| `--ik-accent` | dates and link underline |
| `--ik-rule` | dotted divider |
| `--ik-mark` | highlight colour (reserved for matched text) |

Slots: blog name, each post's date, title and excerpt, placeholder text.

## Behaviour
Typing filters posts whose date, title or excerpt contains the text, ignoring case. The count line updates. Nothing is stored. No animation.

## Accessibility
The search input has a visible label; results are announced politely; every title is a real link with visible focus.

## Remix ideas
- A dark library-card catalogue with call numbers instead of dates.
- A chalkboard menu where each post is a dish with its price as read time.
- A pastel diary index with sticker bullets and a heart beside favourites.
