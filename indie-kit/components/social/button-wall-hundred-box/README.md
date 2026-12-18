# Button wall: hundred-button box
An 'Other Websites' box holding about a hundred 88x31 neighbour buttons in a scrolling grid, with a live search.

## What it is
The big links box: a titled panel packed with button after button, in a fixed-height area that scrolls. This one adds a search field so a visitor can find a neighbour among ninety-six. The page around it is a plain welcome note.

## Seen on
- [thenitpickycat.neocities.org](https://thenitpickycat.neocities.org/): a grid of roughly a hundred 88x31 neighbour buttons in an 'Other Websites' box. Ours is an original rebuild of the idea, with invented sites.

## Anatomy
- `.ik-button-wall-hundred-box` - root with `data-ik-count`
- `__intro`, `__title`, `__small` - the welcome text
- `__box`, `__boxtitle`, `__dots` - the titled panel
- `__tools`, `__search`, `__tally` - search and count
- `__grid` (scroll area), `__item`, `__btn` with pattern modifiers, `__none`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | body font |
| `--ik-page`, `--ik-ink` | page card |
| `--ik-box`, `--ik-edge` | box face and border |
| `--ik-title`, `--ik-title-ink` | box title bar |
| `--ik-box-h` | how tall before scrolling |

Slots: intro text, box title, `data-ik-count`, and the generator lists in script.js; replace with real `<li><a>` items if you like.

## Behaviour
Typing filters the buttons by name and updates "N of M". With no match a friendly note shows. The grid scrolls back to the top on each search. Nothing is stored.

## Accessibility
The search has a visible label, the tally is a polite live region, the scrolling grid is focusable and labelled, and each button link has its site name.

## Remix ideas
- A forum-signature style box with a beveled grey title bar.
- A sticker-album page where each row of buttons gets a hand-written heading.
- Group buttons by colour with a rainbow sorting control.
