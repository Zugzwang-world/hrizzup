# Starry thoughts page
A stream-of-consciousness page behind a framed, star-flanked heading.

## What it is
A 3am corner of a personal site: a boxed heading with a twinkling star either side, a warning that nothing here is edited, and a scrolling pile of short thoughts. Visitors can toss their own thought on the pile.

## Seen on
- [caehdus.neocities.org](https://caehdus.neocities.org/): a thoughts page linked from a framed heading with stars flanking it.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-starry-thoughts-page` - root panel and token holder (`data-ik-max` caps kept thoughts)
- `__door`, `__star`, `__door-text` - the framed heading link with its two stars
- `__warning` - the italic disclaimer
- `__stream`, `__thought` - the scrolling pile and each thought (`--new` while it rises)
- `__form`, `__label`, `__input`, `__send` - add-a-thought form
- `__foot`, `__clear`, `__count` - footer with the sweep button and a count

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-door-font` | thought and heading fonts |
| `--ik-bg`, `--ik-thought-bg` | panel and thought backgrounds |
| `--ik-ink`, `--ik-dim` | main and quiet text |
| `--ik-glow`, `--ik-line` | star/heading colour, borders |
| `--ik-twinkle` | how slowly the stars twinkle |

Slots: heading, warning, the thoughts themselves, `data-ik-max`.

## Behaviour
Submitting appends a thought and scrolls it into view; Enter sends, Shift+Enter makes a new line. Your thoughts are saved in `localStorage` under `ik:starry-thoughts-page`; "sweep up" removes only yours. Reduced motion stops the twinkle and the rise.

## Accessibility
Real link, textarea with label and buttons with visible focus. The thought count is announced politely. Light text on deep indigo exceeds 4.5:1.

## Remix ideas
- A sunny-day version: cream paper, marker doodles and little suns for stars.
- A hacker "notes to self" log with timestamps and a blinking cursor.
- A bedroom-wall of sticky notes where each thought lands at a random tilt.
