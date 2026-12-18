# Currently widget
A cottagecore card listing what you are reading, watching, playing, hearing, eating, making and feeling, each editable with a tap.

## What it is
The "currently..." list from about pages and sidebars: seven lines, each with an icon, a label and your present obsession. Written in italic serif on a pressed-paper card.

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [altalenae.neocities.org](https://altalenae.neocities.org/) - Status box embedded as an iframe from a status service.
- [avenue.neocities.org](https://avenue.neocities.org/) - 'At the Moment' list of date, time, mood, music and weather with a track link.
- [fish2fish.neocities.org](https://fish2fish.neocities.org/mainpage/main.html) - Current section heading followed by a final row of four small GIFs.
- [frammyjammy.com](https://frammyjammy.com/) - Status panel: mood icon, eating, drinking, listening, watching, playing and reading lines with a last-updated stamp.
- [kelprot.neocities.org](https://kelprot.neocities.org/home.html) - Local-time clock and mood image widget under 'The time is' and 'I am currently' lines.
- [lydels.neocities.org](https://lydels.neocities.org/) - Stats block of currently playing, last game beaten and yearly games-finished count.

## Anatomy
- `.ik-currently-widget` - root card and token holder
- `__title`, `__hint` - heading and hint line
- `__list` and `__row` (`data-ik-key` names the row) with `__icon`, `__kind`, `__value`
- `__edit` - the text field that replaces a value while editing
- `__foot` - small closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font stack |
| `--ik-paper`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-leaf`, `--ik-petal` | title/frame and label colours |
| `--ik-edge` | border and dividers |
| `--ik-hover` | hover highlight |
| `--ik-size` | base text size; every other size is in em, so this scales the card |

Slots: title, each row's key, icon, label and starting text, footer. Add a row by copying an `<li>` with a new `data-ik-key`.

## Behaviour
Clicking a value turns it into a text field; Enter or leaving the field saves, Escape cancels. Edits are stored under `ik:currently-widget` in `localStorage`. On your own site you would edit the HTML instead and drop the script. Reduced motion removes the save highlight.

## Accessibility
Values are buttons, the editor has an `aria-label`, focus returns to the button afterwards. Dark text on cream passes 4.5:1.

## Remix ideas
- A library due-date slip stamped with the date.
- A neon "now playing" jukebox panel with equaliser bars.
- Pixel-art inventory slots, one per item.
