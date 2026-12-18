# Word-art styles
A little desktop window of six classic word-art looks that all re-render whatever you type.

## What it is
Six hand-built treatments: slanted blue, rainbow climb, gold medal, red wave, green bevel and ghost outline. Each is plain CSS on real text, so any can be lifted on its own by copying its modifier class.

## Seen on
Common indie-web pattern.

## Anatomy
- `.ik-wordart-styles` - root, tokens, window chrome
- `__titlebar`, `__icon`, `__window-title` - the title bar
- `__bar`, `__label`, `__input` - text entry
- `__grid` and `__cell` (`--dark` for dark cards) - the gallery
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
| `--ik-size` | word-art size |

Slots: the text in each `data-ik-art`, captions, window title. Individual look colours live on each modifier class.

## Behaviour
The script copies the text box value into every element marked `data-ik-art` (as text only). Nothing is stored. There is no animation.

## Accessibility
All looks are real text. The ghost outline style is decorative and fairly thin, so avoid it for essential content. Input has a label and focus ring.

## Remix ideas
- Add a seventh style with a sparkly pink fill for a fan-club banner.
- A monochrome stamp set for a zine, with torn-paper cards.
- Auto-pick one style per page section and use it for the section headings.
