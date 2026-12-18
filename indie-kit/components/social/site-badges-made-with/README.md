# Site badges (made with)
A shelf of 88x31 style badges - made by hand, best viewed with eyes, no tracking - each giving copyable code when picked.

## What it is
The row of tiny badges at the foot of a personal site that says what the site is and is not: made by hand, no tracking, no ads, powered by tea. Here they sit on a shelf; picking one shows a code snippet others can paste.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [corruptedunicorn.neocities.org](https://corruptedunicorn.neocities.org/) - Row of GIF buttons with humorous title tooltips.
- [anlucas.neocities.org](https://anlucas.neocities.org/) - Badge section with lava-lamp gifs, built-with and Neocities buttons.
- [arkmsworld.neocities.org](https://arkmsworld.neocities.org/front_porch.html) - Rows of small badges for free-software, privacy and web-hosting causes.
- [blackmagegaming.com](https://blackmagegaming.com/) - Badges for handcoded, mobile unfriendly and made by a human not AI.
- [bluef00t.neocities.org](https://bluef00t.neocities.org/) - World Wide Web badge image near the bottom.
- [calzonie.neocities.org](https://calzonie.neocities.org/) - Neocities badge button.

## Anatomy
- `.ik-site-badges-made-with` - root and tokens
- `__title`, `__hint` - heading and tip
- `__shelf` - the list of badges
- `__badge` (with a `--name` modifier each) holding `__icon` (inline SVG) and `__txt`
- `__code` area: `__out` textarea, `__copy` button, `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-badge-font` | page font and badge font |
| `--ik-board`, `--ik-text`, `--ik-border` | board colours |
| `--ik-badge-size` | scale of every badge |
| `--ik-select` | selected ring |
| `--ik-button-bg` | copy button |

Slots: each badge's `data-ik-code` label and its two text lines; add a badge by copying a list item and giving it a new modifier with a `--bg`.

## Behaviour
Picking a badge marks it and writes a snippet into the textarea. "Copy code" uses the clipboard where allowed and otherwise selects the text with a hint. Nothing is stored. Reduced motion removes the hover lift.

## Accessibility
Toggle buttons with `aria-pressed`; the text on every badge has contrast of 4.5:1 or more; the snippet box is labelled; results are in a status region.

## Remix ideas
- Pastel kawaii stickers with scalloped edges.
- Tiny pixel-art enamel pins on a denim jacket.
- Dark mode terminal tags that look like shell prompts.
