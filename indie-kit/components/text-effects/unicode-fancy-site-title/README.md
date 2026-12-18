# Unicode fancy site title
A site name set in decorative Unicode letters as a heading link, with a picker that swaps between six alphabets.
## What it is
A diary-style page header whose name, "bramble·hollow", is real text written in script letters, flanked by flowers. It is an `<h1>` link into the main section. Six chips re-set the same name in script, fraktur, double-struck, circled, wide or small-capital letters.
## Seen on
Observed on [kry.pt](https://kry.pt/): the site name appears in stylised Unicode letters as a heading link into the main section. Ours is an original rebuild of the idea.
## Anatomy
- `.ik-unicode-fancy-site-title` - root, with `data-ik-name` and `data-ik-style`
- `__heading` - the `<h1>` holding the flowers (`__orn`) and the link (`__link`)
- `[data-ik-fancy]` - the span the script fills with decorated letters
- `__picker` and `__chip` - the six style toggles
- `__note`, `__garden` - a caption and the section the link jumps to
## Customise
| Token | Controls |
|---|---|
| `--ik-font` | fallback body font |
| `--ik-title-size` | title size (28px to 90px) |
| `--ik-title-color`, `--ik-title-hover` | title colour and hover colour |
| `--ik-ornament` | flowers and the section's left rule |
| `--ik-paper`, `--ik-ink`, `--ik-edge` | card, text and border |
| `--ik-chip`, `--ik-chip-on` | picker chip colours |

Slots: `data-ik-name` (lowercase letters and any symbols), the starting style, the link's `href`, the tagline.
## Behaviour
The script turns each a-z letter into its twin in the chosen Unicode block and leaves every other character alone. The choice is remembered in `localStorage` under `ik:unicode-fancy-site-title`. Without script the pre-set script-letter title still shows. Reduced motion drops the hover letter-spacing.
## Accessibility
Decorative letters read badly in screen readers, so the link carries an `aria-label` with the plain name. Chips use `aria-pressed`. Colour contrast passes on the cream card. Fonts differ per device: if a style shows empty boxes, pick another.
## Remix ideas
- A gothic black-and-red masthead in fraktur with bats as the ornaments.
- A bubbly pastel title in circled letters on a sticker-sheet background.
- A vaporwave wide-letter banner on a sunset gradient.
