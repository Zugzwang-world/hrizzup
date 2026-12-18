# Link-back button pair with code
Two CSS 88x31 site buttons in a bordered two-cell table; pick one and a copyable HTML snippet updates to match, with an artist credit.

## What it is
The "grab my button" corner of a personal site or webring: two link buttons (a still one and a twinkly one) side by side in an old-fashioned bordered table, a credit for whoever drew them, and a code box that always holds the snippet for the button you picked, with a copy button.

## Seen on
- [cdring.neocities.org](https://cdring.neocities.org): a two-cell table showing the ring's two buttons, one still and one animated, with a line crediting the person who drew them. The picker and code box are our addition.

## Anatomy
- `.ik-link-back-button-pair-code`: the card (root).
- `__title`, `__intro`: heading and short invitation.
- `__table`: the bordered two-cell radio group; each `__cell` is a label holding a hidden `__pick` radio, a `__btn` and a `__cap` caption.
- `__btn--still` (with `__planet`) and `__btn--twinkle` (with `__stars`): the two buttons, drawn in CSS at `--ik-btn-scale` times 88x31.
- `__credit`: who drew the buttons.
- `__code-label`, `__code`: the read-only snippet box.
- `__actions`, `__copy`, `__status`: copy button and its message.
- `__note`: the polite please-don't-hotlink line.

## Customise
| Token | What it changes |
|---|---|
| `--ik-card-bg` | card background |
| `--ik-ink` | text and code colour |
| `--ik-accent` | headings, links, copy button and focus ring |
| `--ik-border` | table and card borders |
| `--ik-btn-bg` | still button background |
| `--ik-btn-ink` | button lettering and planet ring |
| `--ik-star` | twinkling star colour |
| `--ik-font` | body font |
| `--ik-font-mono` | code and caption font |
| `--ik-btn-scale` | how big the 88x31 buttons are shown |
| `--ik-twinkle-time` | speed of the star twinkle |

Content slots: the title and intro; the two buttons' lettering and captions; the credit; `data-ik-href` (where the button links), `data-ik-name` (alt text) and `data-ik-file` (image file name start) on the root; the hotlinking note.

## Behaviour
The script gives each instance its own radio group name, writes the snippet for the checked button into the code box and rewrites it when you pick the other one. **copy code** uses the clipboard when allowed; otherwise it selects the snippet and says to press Ctrl+C. The message clears after a moment. Nothing is stored. The twinkle is a slow CSS fade that reduced motion switches off.

## Accessibility
The buttons are real radio inputs inside labels, so they work with Tab and the arrow keys and show a dashed focus ring around the chosen button. The drawn buttons are hidden from screen readers; the captions name them. The code box has a label, the copy button is a real button and its result is in a polite status region.

## Remix ideas
- "Make it a cute pastel version with a strawberry button and a sparkly animated one, pink card and heart bullets."
- "Turn it into a Windows-98 style dialog: grey bevelled card, blue title bar and an OK-style copy button."
- "Give it three buttons (88x31, 80x15 mini badge and a tall 120x60 banner) and let the picker switch between sizes."
