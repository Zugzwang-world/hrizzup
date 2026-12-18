# Trophy room popup panel
A dark popup window of bronze, silver, gold and secret achievements with a close button, unlocked by poking a little room, with toasts.

## What it is
A gamified corner for a personal site. Visitors poke a small room (lamp, plant, radio), trophies unlock with a toast, and a tracked score fills a meter. The window can be closed with its red button and brought back from a gold "Trophies" tab.

## Seen on
Inspired by [ichomancer.com](https://ichomancer.com/), whose achievements panel has a close control. Ours is an original rebuild of the idea, with our own trophies and room.

## Anatomy
- `.ik-trophy-room-popup-panel` - root; `data-ik-lamp` is the room's light
- `__room` - `__props` (`__prop--lamp`, `--plant`, `--radio`) and the `__reopen` tab
- `__window` - `__titlebar` (`__title`, `__close`), `__score` with `__meter`, `__list` of `__item`s, `__foot`
- each item: `__row` button with `__medal`, `__name`, `__desc`, `__secret`, `__pts`
- `__toast` - the unlock announcement

## Customise
| Token | Controls |
|---|---|
| `--ik-wall` | room wallpaper |
| `--ik-chrome`, `--ik-chrome-light`, `--ik-window-bg` | window frame and body |
| `--ik-ink`, `--ik-muted` | text |
| `--ik-gold`, `--ik-silver`, `--ik-bronze` | tier colours |
| `--ik-accent` | focus ring and meter |
| `--ik-slide-time` | toast and close animation, 0.2s to 1s |

Each trophy is a list item with `data-ik-id`, `data-ik-tier` (bronze, silver, gold) and `data-ik-pts`; add `data-ik-secret` to hide its description until it is earned. The unlock rules live in `script.js`.

## Behaviour
Welcome unlocks on first open, the lamp, plant and radio unlock their trophies, opening three locked hints unlocks Curious cat, closing and reopening unlocks Tidy mind, and everything else unlocks the secret gold trophy. Progress is kept in `localStorage` under `ik:trophy-room-popup-panel`; Reset clears it. Under reduced motion the window closes at once and the toast does not slide.

## Accessibility
The panel is a labelled dialog; Escape and the close button both close it and focus goes to the reopen tab. Locked rows are buttons that reveal their hint. Unlocks are spoken through a polite status region. Tiers differ by name and points as well as colour.

## Remix ideas
- A cosy-game look: parchment window, wax-seal medals and a quill cursor.
- Tie trophies to real site actions: signing the guestbook, finding a hidden link, a ten-day streak.
- Pin the toast to the top of a fixed layout for use over a whole site.
