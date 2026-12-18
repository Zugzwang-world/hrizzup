# Word-art styles
A little desktop window of six classic word-art looks: type your text, pick a card, see it big.

## What it is
Six hand-built treatments: slanted blue, rainbow climb, gold medal, red wave, green bevel and ghost outline. Each is plain CSS on real text, so any can be lifted on its own by copying its modifier class.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [artwork.neocities.org](https://artwork.neocities.org/) - Uppercase, letter-spaced title flanked by flower symbols.

## Anatomy
- `.ik-wordart-styles` - root, tokens, window chrome
- `__titlebar`, `__icon`, `__window-title` - the title bar
- `__bar`, `__label`, `__input` - text entry
- `__grid` and `__cell` (a `<button>` with `data-ik-style` and `aria-pressed`; `--dark` for dark cards) - the gallery
- `__preview` (`--dark` when the chosen card is dark) holding `__big` (`data-ik-big`) - the large chosen style
- `__status` - status bar; its `data-ik-status` part names the chosen style
- `__art` - one word-art line carrying a style modifier: `--slant`, `--rainbow`, `--gold`, `--wave`, `--bevel`, `--outline`
- `__name` - caption for the style

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | window and word-art fonts |
| `--ik-win-face`, `--ik-win-light`, `--ik-win-dark` | window bevel colours |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-cell-light`, `--ik-cell-dark` | gallery card colours |
| `--ik-ink` | window text colour |
| `--ik-size` | word-art size in the cards |
| `--ik-big-size` | word-art size in the preview |
| `--ik-pick` | selected card highlight |

Slots: the text in each `data-ik-art`, captions, window title, the note in the status bar. Individual look colours live on each modifier class.

## Behaviour
The script copies the text box value into every element marked `data-ik-art` (as text only; an empty box falls back to the starting text). Clicking a card sets `aria-pressed`, swaps the style modifier on the big preview, darkens the preview for dark cards and names the style in the status bar. Nothing is stored. There is no animation.

## Accessibility
All looks are real text. The ghost outline style is decorative and fairly thin, so avoid it for essential content. Input has a label and focus ring; the cards are real toggle buttons and the status names the chosen style through a polite live region.

## Remix ideas
- Add a seventh style with a sparkly pink fill for a fan-club banner.
- A monochrome stamp set for a zine, with torn-paper cards.
- Auto-pick one style per page section and use it for the section headings.
