# Draggable cards (grab by header)
Pinned index cards on a cork board that you move by their coloured header with mouse, touch or arrow keys, with a Tidy up button.

## What it is
A pin board of little ruled cards (chores, now playing, a recipe, site news, a mood). Only the header is the handle, so text inside stays selectable and links stay clickable. Whatever you touch comes to the front, and the board remembers where you left everything.

## Seen on
[nenrikido.neocities.org](https://nenrikido.neocities.org/): cards on the page are dragged by their header to move them. Ours is an original rebuild of the idea, styled as paper cards rather than windows.

## Anatomy
- `.ik-drag-cards-by-header` - root, the board; positions its cards absolutely
- `__card` - one card, with a colour modifier (`--mint`, `--rose`, `--sun`, `--sky`, `--lilac`) and `--held` while dragged; `data-ik-x` and `data-ik-y` give its starting place in percent
- `__grip` - the header button that is the handle
- `__body`, `__list`, `__line` - ruled content; `__disc`, `__face` - small pictures
- `__hint` and `__reset` - the tip line and the Tidy up button

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | interface and handwriting fonts |
| `--ik-board`, `--ik-board-dot` | cork colour and speckle |
| `--ik-paper`, `--ik-rule`, `--ik-ink` | card paper, ruled lines, text |
| `--ik-card-width` | card width |
| `--ik-lift` | lift shadow transition |

Slots: the cards themselves, their header text and the matching `aria-label`, starting positions, header colour.

## Behaviour
Pointer events with capture drive the drag, so it works for mouse, pen and touch, and the card stays inside the board. Positions are stored as fractions of the free space in `localStorage` under `ik:drag-cards-by-header:<n>`, so they survive resizes and reloads. Tidy up clears them. A spinning record is the only animation; reduced motion stops it.

## Accessibility
Each header is a `button` with a label naming the card. Arrow keys move the focused card by 12px, Shift by 48px. Focus rings are thick and visible. The cards keep their DOM order, so reading order never changes.

## Remix ideas
- Turn the cards into old operating-system windows with title bars and close boxes.
- Make them polaroids that you drag by the white strip at the bottom.
- Add a magnetic snap to a grid for a tidy dashboard-style start page.
