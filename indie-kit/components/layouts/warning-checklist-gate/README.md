# Warning checklist gate
A dark entrance page with a title, a short intro and three bold content warnings that must each be ticked before the ENTER link unlocks.

## What it is
An honest "are you sure" page for a site with heavy themes. Instead of a single button, each warning is its own tickable card, so the visitor reads them one by one.

## Seen on
- [ranfren.neocities.org](https://ranfren.neocities.org/): an entrance page with a title, an intro, three bold warnings about music and disturbing or mature content, and a best-viewed note.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-warning-checklist-gate` - root, full-page backdrop
- `__card` - the framed notice; `__small`, `__title`, `__intro`
- `__warnings` / `__warn` - the three warning cards, each with a `__box` checkbox, `__w-head` and `__w-body`
- `__status` - progress line
- `__enter` - the link that unlocks; `__best` - the best-viewed note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and display fonts |
| `--ik-bg`, `--ik-paper` | page and card colours |
| `--ik-text`, `--ik-bone` | text and title colours |
| `--ik-blood` | accent, heading and button colour |
| `--ik-line` | warning box borders |
| `--ik-ok` | colour of a ticked warning heading |

Slots: all the copy; add or remove `__warn` items and the script counts them.

## Behaviour
Ticking updates the status line and sets `aria-disabled` on the enter link; clicks are ignored until every box is ticked. Nothing is stored, so the gate shows again on each visit. A real site could save a flag in `localStorage` and skip the gate.

## Accessibility
Native checkboxes in labels, a polite status line, visible focus. The locked link has a lower-contrast look but still reads at 4.5:1.

## Remix ideas
- A kawaii "sparkle check" version with pink hearts instead of crosses.
- A terminal licence-agreement screen with `[x]` boxes.
- A museum "mind the exhibit" gate in cream and brass.
