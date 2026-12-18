# Profile card with icon fields
A pixel-window profile card: avatar, icon-labelled fact rows, then a bio.

## What it is
The "about me" block many personal sites open with. Short facts get their own small icon and label, so a visitor can scan name, age, pronouns and taste at a glance; a longer bio follows in a dashed box. The avatar and icons are drawn as pixel SVG, no files.

## Seen on
- [plasticdino.net](https://plasticdino.net/) - a profile with small icon-labelled fields (name, age, pronouns, favourite music) before a bio paragraph. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-profile-card-icon-fields` - root article
- `__bar`, `__bar-title`, `__bar-dots` - title bar
- `__side`, `__frame`, `__avatar`, `__status` - portrait column
- `__main`, `__name`, `__fields` (a `dl`), `__row`, `__label` with `__icon`, `__value`
- `__bio`, `__bio-title` - the bio box

## Customise
| Token | Controls |
|---|---|
| `--ik-ink`, `--ik-card` | outline/text and paper |
| `--ik-bar`, `--ik-bar-text` | title bar |
| `--ik-field`, `--ik-field-line` | fact rows |
| `--ik-accent` | pink highlights |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-icon-size`, `--ik-avatar-size` | icon and avatar scale |

Slots: add or remove `__row` blocks; swap an icon by replacing its inline SVG (a `viewBox="0 0 8 8"` pixel grid works well).

## Behaviour
Static: no script, nothing stored, no animation.

## Accessibility
A description list pairs each label with its value; icons and avatar are `aria-hidden`. Rows wrap at narrow widths.

## Remix ideas
- A trading-card version with holographic border and stat bars.
- A cosy cottagecore note card with pressed-flower icons.
- A terminal `whoami` output using the same rows.
