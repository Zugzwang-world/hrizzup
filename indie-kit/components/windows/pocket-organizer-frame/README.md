# Pocket organizer frame
A grey 90s digital organizer with a green-grey LCD and four working apps: calendar, names, to-do list and memo.

## What it is
Your content inside a pocket personal organizer, the gadget people carried before phones did everything. Four hardware buttons below the screen switch between a month calendar with event dots, an address list, a to-do list that saves, and a memo pad that saves. A rocker scrolls the screen, a tiny reset pinhole clears your saved items, and a stylus sits in the side slot.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-pocket-organizer-frame` - root; tokens and `data-ik-year`, `data-ik-month` (0 to 11), `data-ik-today`
- `__device`, `__brand` - the case and its label
- `__lcdwrap` > `__lcd` with `__titlebar` and `__body` - the screen
- `__app` (`data-ik-app`) - one panel each: Dates (`__cal`, `__day`, `__event`), Names (`__contacts`, `__card`), To-do (`__todos`, `__add`), Memo (`__memo`)
- `__keys` with `__app-btn` buttons and `__rocker` - hardware controls
- `__reset` - the pinhole; `__stylus` - decoration

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui` | LCD font and case lettering |
| `--ik-case`, `--ik-case-light`, `--ik-case-dark` | plastic |
| `--ik-lcd-bg`, `--ik-lcd-ink`, `--ik-lcd-mid` | LCD palette |
| `--ik-key`, `--ik-key-ink` | hardware buttons |
| `--ik-accent` | the active app button |

Slots: the month, year and today (data attributes), the `EVENTS` table at the top of the script, the contacts (`data-ik-name`, `data-ik-tel`, `data-ik-note`), and the starting to-dos and memo text.

## Behaviour
The calendar is built from the data attributes. Selecting a day shows its event; selecting a name shows a card. To-dos can be added, ticked and deleted, and the memo is saved as you type, both in `localStorage` under keys that start with `ik:pocket-organizer-frame`. Reset restores the starting to-dos and memo. Nothing here animates, so there is no reduced-motion difference.

## Accessibility
Hardware keys, days, names and to-do controls are all real buttons, checkboxes or inputs with labels and visible focus. The selected app uses `aria-pressed`; the event line and name card are polite live regions; the screen body can be focused to scroll with arrow keys.

## Remix ideas
- A leather-bound paper-style diary with a ribbon, same four tabs.
- A bright orange kids' organizer with a monochrome pixel pet on the dates page.
- A black business model with an amber backlit screen and a number-crunching memo.
