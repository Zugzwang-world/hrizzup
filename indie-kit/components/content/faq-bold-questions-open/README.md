# FAQ, bold questions always open
A zine-style FAQ: four numbered cards, loud questions, short answers, nothing collapsed.

## What it is
For small sites the questions fit on one screen, so this FAQ shows everything at once. Big condensed question headings sit over a couple of plain sentences. Jump chips at the top move focus to a card and give it a brief pop.

## Seen on
- [plasticdino.net](https://plasticdino.net/) - a short FAQ with bold question headings and brief answers about reusing the work, site help, tools and a username's meaning. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-faq-bold-questions-open` - root section
- `__head`, `__title`, `__lede`, `__jump`, `__chip` - heading and jump buttons (`data-ik-jump`)
- `__grid` - responsive card grid
- `__item` (`data-ik-id`), `__num`, `__q`, `__a` - one question card
- `__foot`, `__stamp` - closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | page and card paper, text and outlines |
| `--ik-hot` | title block, focus rings, stamp |
| `--ik-sun`, `--ik-mint`, `--ik-sky` | card colours |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-border` | outline weight |
| `--ik-flash-time` | length of the pop |

Slots: each item's `data-ik-id`, question and answer, and the matching chip's `data-ik-jump`.

## Behaviour
Chips scroll the card into view (smooth unless reduced motion), focus its heading and play a short pop. Nothing is stored.

## Accessibility
Real headings and paragraphs, no hidden content. Chips are buttons; headings take focus when jumped to. Reduced motion replaces the pop with a static outline.

## Remix ideas
- A cute pastel version with rounded stickers and a mascot per question.
- A terminal look: `$ faq --all` with green monospace answers.
- Add a fifth card whose answer changes daily.
