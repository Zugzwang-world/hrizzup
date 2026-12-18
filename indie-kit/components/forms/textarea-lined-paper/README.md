# Lined paper textarea
A diary-style textarea on ruled, graph or legal-pad paper with punched holes, a margin line, a counter and a tear-out button.

## What it is
A message box for guestbooks and diary pages. The ruling is a background gradient locked to the line height, and `background-attachment: local` keeps the lines moving with the text when it scrolls.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-textarea-lined-paper` - root; `--grid` and `--yellow` modifiers set by the script
- `__tabs` / `__tab` - paper style toggles
- `__sheet` - the paper, with `__hole` x3 and the margin line (a pseudo-element)
- `__label` - "Dear diary," line; `__text` - the textarea
- `__foot`, `__count`, `__btn` - counter and tear-out button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | handwriting font |
| `--ik-line-h` | line spacing; ruling follows it |
| `--ik-paper`, `--ik-edge` | paper and edge |
| `--ik-rule`, `--ik-margin` | ruled lines and margin |
| `--ik-ink` | text colour |
| `--ik-hole`, `--ik-tab`, `--ik-focus` | holes, tabs, focus outline |

Slots: label, placeholder, starting text, `data-ik-max`.

## Behaviour
Counts characters up to the limit, saves text and paper choice to `localStorage` (`ik:textarea-lined-paper:*`), and "Tear out page" flies the sheet away before clearing it. With reduced motion it clears at once.

## Accessibility
Real textarea with a visible label and focus outline. Tabs have `aria-pressed`. Placeholder and ink colours pass 4.5:1 on the paper.

## Remix ideas
- Parchment with ink-blot caret and a wax seal send button.
- Dark blueprint paper with white grid lines.
- Pastel sticker-note pad with a different tilt for each page.
