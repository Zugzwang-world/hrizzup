# Grouped links with retired shelf
Centred text-link groups divided by dashed rules, ending in a fold-out shelf of old pages kept for history, each with a little year stamp.

## What it is
A plain-text site menu for a long single-column fan site: a few small groups of links, then a "dusty old pages" shelf that folds open. Old pages stay reachable instead of being deleted, each tagged with the year it was made.

## Seen on
- wackyworkbench.neocities.org: below the views milestone near the top of the column, plain text links in groups (refresh, profile and about, current pages, then a group of older outdated pages kept instead of deleted). Our version is original code and text.

## Anatomy
- `.ik-grouped-links-retired-shelf` - root `nav`, holds the tokens
- `__group` - one labelled group: `__label` and `__list`
- `__shelf` - the `details` element for old pages, with `__summary` and `__count`
- `__list--retired` - the old-page list; `__year` - the tilted year stamp

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole nav |
| `--ik-text`, `--ik-label` | text and group label colours |
| `--ik-link`, `--ik-link-hover` | link colours |
| `--ik-divider` | dashed rules and `~` separators |
| `--ik-retired-bg`, `--ik-retired-link` | the opened shelf and its links |
| `--ik-stamp` | shelf title and year stamps |

Slots: group labels, the links in each group, the shelf title and count, and the old-page links with their years.

## Behaviour
No JavaScript. The shelf is a native `details` element, closed by default; add `open` to show it from the start. Links wrap onto new lines on narrow screens.

## Accessibility
A labelled `nav` landmark built from real lists; the shelf opens with Enter or Space and announces whether it is open; every link and the summary show a focus ring.

## Remix ideas
- Open the shelf by default and use it as a full site archive, newest year first.
- Swap the `~` separators for tiny pixel arrows or stars.
- Add a "new!" stamp next to the freshest page in the current group.
