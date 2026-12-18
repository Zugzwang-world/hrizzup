# Bilingual header toggle
A header with a two-language switch that flips every marked piece of text on the page between English and Russian.

## What it is
A small site header with the brand, three nav links and an `English / Русский` switch in the corner. Each translatable piece of text is a pair of spans, one per language; the switch shows one and hides the other, sets the `lang` attribute and remembers the choice.

## Seen on
[tatsumoto.neocities.org](https://tatsumoto.neocities.org/): an English / Russian language switch in the header. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-bilingual-header-toggle` - root; `data-ik-default` is the first language
- `__bar` - the header strip; `__brand`, `__mark`, `__name` - logo and site name
- `__nav` - the navigation links (current page marked with `aria-current`)
- `__switch` - the pill holding the two `__btn` buttons (`data-ik-lang="en"` / `"ru"`) and a `__slash`
- `[data-ik-en]`, `[data-ik-ru]` - any text span, anywhere inside the root, that has a translation
- `__page`, `__title`, `__date`, `__foot` - demo article

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | article font |
| `--ik-ui-font` | header and labels font |
| `--ik-paper`, `--ik-ink` | page colour and text |
| `--ik-accent` | logo disc, date, focus ring |
| `--ik-bar-bg`, `--ik-bar-text` | header strip |
| `--ik-rule` | double rule and dashed lines |
| `--ik-switch-on`, `--ik-switch-on-text` | the chosen language pill |

Slots: every `data-ik-en` / `data-ik-ru` pair. To add a language, add a button with `data-ik-lang="de"`, matching `data-ik-de` spans, and one more `[data-ik-current]` hiding rule.

## Behaviour
Clicking a button sets `data-ik-current` and `lang` on the root and saves the choice in `localStorage` under `ik:bilingual-header-toggle`. No animation.

## Accessibility
Real buttons with `aria-pressed`; the group is labelled in both languages; each button carries its own `lang`. Hidden-language text is `display: none`, so screen readers hear only the chosen one.

## Remix ideas
- A terminal-green header with `[EN] [RU]` brackets instead of a pill.
- A flag-free pair of tiny hand-drawn stamps that press down when chosen.
- Three languages as a rotating single button that cycles on each click.
