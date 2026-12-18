# Documentation-style learning guide home
A calm, readable home page for a free learning guide, with an English/German switch that works.

## What it is
A header with logo, a language switch and a text nav that ends in a support link; a plain hero with two buttons; four feature cards with star notes from learners; a numbered list of ten recent articles beside a tools list, follow buttons and a tip jar. There is a small silent-until-pressed metronome tool to prove the tools are real.

## Seen on
[tatsumoto.neocities.org](https://tatsumoto.neocities.org) - borrows its structure and mood (logo and language switch, top nav with a donate link, hero, feature sections, numbered recent articles, tools, follow-the-updates buttons). An original rebuild with an invented topic, words and art.

## Anatomy
- `__header` - `__logo`, `__lang` switch (`language-switch-header`), `__nav` (`navbar-button-row`) with a `__support` link (`tip-jar-support`)
- `__hero` - eyebrow, headline, lead and call-to-action buttons
- `__features` - four `__feature` cards with `__stars`; `review-card-stars`
- `__articles` - numbered `__list` of dated articles; `blog-post-list`
- `__tools` - `__toollist` and the `__metro` demo
- `__follow` - `__feedbtn` buttons; `follow-feed-buttons`
- `__tip` - the tip jar; `tip-jar-support`
- `__footer` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | page and card backgrounds |
| `--ik-ink`, `--ik-muted` | text colours |
| `--ik-accent`, `--ik-accent-2` | blue and orange |
| `--ik-border` | outlines |
| `--ik-heading-font`, `--ik-font` | fonts |

Slots: every text node with `data-en` and `data-de` carries both languages; the article list, tool list, feed buttons and `data-ik-bpm` on the metronome.

## Behaviour
The switch swaps every `data-en` / `data-de` text, sets `lang` on translated nodes and remembers the choice in `localStorage` (`ik:docs-hero-guide-lang-switch`). The metronome makes sound only after a press, using WebAudio, and stops when the tab is hidden. No animation.

## Accessibility
Real links and buttons, `aria-pressed` on the language buttons, text labels on star ratings, a polite live region for the beat. Dark text on white; the orange and blue pass 4.5:1.

## Remix ideas
- Dark docs theme with a monospace body and a sidebar table of contents.
- Cheerful school-workbook look with crayon underlines and a mascot.
- Same layout for a recipe guide: tools become converters and timers.
