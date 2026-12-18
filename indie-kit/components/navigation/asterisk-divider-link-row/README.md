# Asterisk divider link row
Plain uppercase text links in one typewriter row above a divider made of asterisks that always fits the width.

## What it is
The most honest navigation there is: seven uppercase words in a row, a line of asterisks under them, then the page. The demo uses it on a fan archive's character data sheet, with a drawn portrait and a stat list.

## Seen on
- [ranfren.neocities.org](https://ranfren.neocities.org/main.html): plain uppercase text links in one row above an asterisk divider.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-asterisk-divider-link-row` - root (the sheet of paper)
- `__top`, `__site` - header and small site line
- `__nav` and `__link` - the row of links (`aria-current="page"` underlines one)
- `__rule` - the asterisk divider, made with a long `::before` string clipped by `overflow: hidden`
- `__page`, `__portrait`, `__sheet`, `__name`, `__aka`, `__data`, `__note` - the demo content

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | typewriter font and base size |
| `--ik-paper`, `--ik-ink`, `--ik-muted` | page and text colours |
| `--ik-link` | link colour |
| `--ik-hover`, `--ik-hover-bg` | inverted hover colours |
| `--ik-rule` | asterisk line colour |

Slots: the seven link words, and anything in the page body. Change the divider by editing the string in `__rule::before` (stars, dashes, tildes).

## Behaviour
No script. Hover or focus inverts a link to light-on-dark. The divider is clipped to the width, so it never causes sideways scrolling. Nothing animates.

## Accessibility
Links are real anchors in a labelled `nav`. The decorative rule is an empty `aria-hidden` element with generated content. Contrast is dark ink on pale paper. The row wraps on narrow screens.

## Remix ideas
- Swap the stars for tildes and the paper for a green terminal screen.
- Make the divider a row of tiny hearts in a pastel diary.
- Use dashes and a bold black bar for a brutalist zine header.
