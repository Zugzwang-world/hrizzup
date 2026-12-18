# Open call neighbour slots
A links box with a few neighbour buttons and empty dashed lots that visitors can claim with their own site's name.

## What it is
A home-page open call: a short note saying the links page wants company, a grid of 88x31-shaped neighbour buttons, and a row of empty dashed lots. Click a lot, type your site's name, and a fresh button is pinned in its place, so the "add me!" request becomes something a visitor can actually do.

## Seen on
- [sunfishdreamworld.neocities.org](https://sunfishdreamworld.neocities.org) - a welcome note at the top of the main text asking like-minded visitors to get in touch so their sites can be added to the links.

## Anatomy
- `.ik-open-call-neighbour-slots` - root, holds the tokens
- `__title` and `__note` - the heading and the open-call message
- `__grid` and `__lot` - the list of lots, one per button
- `__button` (`--a`, `--b`, `--c`, `--new`) - a neighbour's button
- `__slot` - an empty dashed lot
- `__form`, `__label`, `__input`, `__actions`, `__send`, `__cancel` - the pin-your-button form
- `__count` - the neighbours and empty-lots tally

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of every part |
| `--ik-box-bg`, `--ik-box-edge` | box paper and its border and shadow |
| `--ik-ink`, `--ik-accent` | text, title and focus outline |
| `--ik-slot-edge`, `--ik-slot-ink` | empty lots |
| `--ik-btn-a`, `--ik-btn-b`, `--ik-btn-c` | the three neighbour colours |
| `--ik-btn-new` | buttons visitors pin, and the send button |
| `--ik-btn-size` | button width; height keeps the 88 by 31 shape |
| `--ik-speed` | hover nudge speed |

Slots: the title, the note, each neighbour button's name and link, how many empty lots you list, and the form label.

## Behaviour
Clicking an empty lot opens the form; sending it swaps that lot for a new button with the typed name (up to 14 letters) and updates the tally. Names are kept in `localStorage` under `ik:open-call-neighbour-slots`, so this visitor sees their button again; a real site would send the name to a guestbook or comment form instead. Demo links go nowhere. With reduced motion the hover nudge is turned off.

## Accessibility
Empty lots are real buttons, the input has a label, focus moves into the form and back to the new button, and the tally is a polite live region. Text sits at high contrast on the paper colour. Nothing flashes.

## Remix ideas
- A pastel sticker sheet with heart-shaped lots for a kawaii links page.
- A green-on-black terminal "free ports" grid where each lot reads `[ open ]`.
- A seaside postcard rack where each lot is a blank card on a little hook.
