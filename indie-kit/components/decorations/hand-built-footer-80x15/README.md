# Hand-built footer with 80x15 badges
A page footer with a built-by-hand note and a row of tiny two-tone 80x15 badges, the last one being the site's own.

## What it is
The bottom of a personal page where the owner says, proudly, that all of it was typed by hand, and backs it up with a row of 80x15 badges: the half-height cousins of the 88x31 button, each a colour cell and a word cell. The badges are drawn in CSS and scaled up three times so they read in a screenshot.

## Seen on
[shens.world](https://shens.world/): a footer note saying the site was built by hand, beside a small 80x15 badge for the site. Ours is an original rebuild of the idea, with our own wording and badges.

## Anatomy
- `.ik-hand-built-footer-80x15` - root `<footer>`, holds the tokens
- `__title`, `__note` - the heading line and the hand-built note
- `__badges` - the badge list; `__badge` is one 80x15 badge with `__left` (colour cell) and `__right` (word cell)
- `__badge--moss`, `--ink`, `--plum`, `--rust`, `--site` - colourways
- `__caption` - the line inviting people to take the site badge
- `__links`, `__link` - footer links; `__small` - the last-updated line

## Customise
| Token | Controls |
|---|---|
| `--ik-u` | size of one badge pixel (3px gives 240 by 45; 1px gives true 80 by 15) |
| `--ik-font`, `--ik-badge-font` | note font and badge font |
| `--ik-paper`, `--ik-edge` | footer background; borders, badge outline and shadow |
| `--ik-ink`, `--ik-ink-soft`, `--ik-link` | text, small print and link colours |
| `--ik-badge-left`, `--ik-badge-left-ink` | a badge's colour cell and its text |
| `--ik-badge-right`, `--ik-badge-right-ink` | a badge's word cell and its text |

Slots: the title, the note, each badge's two words, the caption, the links and the last-updated line.

## Behaviour
No script. Badges wrap and shrink on narrow screens. Nothing animates.

## Accessibility
Everything is real text: the badges are a list of words, the links are ordinary links with a dashed focus ring, and every colour pair passes 4.5:1.

## Remix ideas
- True-size badges (`--ik-u: 1px`) in one tight line under a single sentence, for a minimal footer.
- A terminal look: black paper, green ink, badges with green colour cells and monospace words.
- Wrap each badge in a link and turn the row into a "tools i used" credit strip.
