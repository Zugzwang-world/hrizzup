# Webcomic directory listing cards
A two-colour riso-print directory page of webcomic cards, each with a genre label, title, byline and premise, plus genre filters and a surprise button.

## What it is
The "listing card" idea for a comic directory or a creator's catalogue: a small label naming the genre, the comic's title, who made it, and a one-paragraph premise that makes you want to click. The page is printed in two inks, blue and pink, slightly misregistered like a risograph zine.

## Seen on
Inspired by [knifebeetle.neocities.org](https://knifebeetle.neocities.org/), whose comic listing uses a genre label, title, byline and premise paragraph. Ours is an original rebuild of the idea, with invented comics and our own look.

## Anatomy
- `.ik-webcomic-directory-listing-cards` - root and page shell
- `__masthead` - `__title`, `__tagline`
- `__bar` - `__chips` of `__chip` genre filters, `__surprise`, `__count`
- `__grid` of `__card`s: `__label`, `__name` (a link), `__by`, `__premise`, `__meta`
- `__empty` - shown when a filter matches nothing

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-card` | page and card paper |
| `--ik-ink`, `--ik-pink`, `--ik-pink-soft` | the two inks and the highlighter |
| `--ik-title-font`, `--ik-body-font`, `--ik-label-font` | fonts (system stacks) |
| `--ik-offset` | size of the misprint offset, 0 to 10px |

Each card lists its filter tags in `data-ik-genres` (space separated); chips use the same words in `data-ik-genre`.

## Behaviour
Chips hide cards that do not carry the chosen tag and update the count. "Surprise me" highlights and scrolls to a random visible card. Nothing is stored. Reduced motion removes the hover lift and uses instant scrolling.

## Accessibility
Chips are real buttons with `aria-pressed`; the result count is a polite status; each title is a link. The pink shadow is decoration only, and all text is blue or black on cream with high contrast.

## Remix ideas
- Library catalogue cards with a call number and a due-date stamp.
- A dark neon version: genre labels as arcade cabinet stickers.
- A trading-card look with holographic corners for completed series.
