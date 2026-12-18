# Crimson goth three-column hub
A dark red personal hub with sidebars, a parody ad strip and a manifesto.

## What it is
A starter home page for a creator who mixes art, activism and a long list of friends. Everything shown is invented.

## Seen on
[lupinus.neocities.org](https://lupinus.neocities.org): borrows the centre column with two sidebars, red line dividers, ad strip and manifesto. This is an original rebuild.

## Anatomy
- `__banner` - site title
- `__nav` - `navbar-button-row`
- `__left` (`__resources`, `__neighbours`) - `holy-grail-three-column`
- `__centre` - `holy-grail-three-column`
- `__adspace` - `adspace-strip`
- `__divider` - `divider-pixel-set`
- `__manifesto` - `before-you-follow-block`
- `__changelog` - `changelog-update-log`
- `__linkback` - `link-back-button-code`
- `__right` (`__mag`, `__oc`, `__fanlists`) - `cliques-fanlistings`
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box backgrounds |
| `--ik-text`, `--ik-accent`, `--ik-accent-2` | text, headings and dividers, links |
| `--ik-border` | borders |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: every list, the manifesto text, the link-back snippet.

## Behaviour
To-do ticks are remembered in `localStorage` under `ik:crimson-goth-three-column-adspace`. The copy button copies the snippet. No animation.

## Accessibility
Landmarks and labelled sections; checkboxes and buttons are native; one column at 320px.

## Remix ideas
- Forest green and moss for an ecology club.
- Pastel pink with sticker dividers.
- Swap the manifesto for a "house rules" block.
