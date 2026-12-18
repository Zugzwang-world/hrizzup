# Profile card with icon details
A pastel bio card with a round avatar and four icon-labelled details: pronouns, star sign, location and a live local clock.
## What it is
A friendly about-me card for a sidebar or about page. Each detail has a little line icon and a handwritten value. The clock shows the owner's time zone, so visitors know when a reply might come.
## Seen on
- [frills.dev](https://frills.dev/): a bio card with an avatar and icon details for pronouns, star sign, location and local time. Ours is an original rebuild of the idea, with its own character and icons.
## Anatomy
- `.ik-profile-card-icon-details` - root with `data-ik-tz`
- `__top`: `__avatar`, `__who` (`__name`, `__handle`, `__status`)
- `__bio`
- `__list` of `__row` (a `dt` icon and label, a `dd` value); `__sign`, `__place`, `__time`
- `__reading` - the pop-up star sign line
## Customise
| Token | Controls |
|---|---|
| `--ik-card` | card background |
| `--ik-ink`, `--ik-muted` | text and labels |
| `--ik-pink`, `--ik-mint` | accents |
| `--ik-border` | outlines |
| `--ik-font`, `--ik-hand` | fonts |
| `--ik-avatar` | avatar size |

Slots: all text, the rows (copy a `__row`), `data-ik-tz` (an IANA zone name like `Europe/Lisbon`).
## Behaviour
The clock updates every 10 seconds while the tab is visible and clicking it flips 12/24 hour, remembered in `localStorage` under `ik:profile-card-icon-details`. Clicking the star sign shows or hides a one-line reading.
## Accessibility
Real description list; buttons with focus rings; icons hidden from screen readers; reading is a status region.
## Remix ideas
- A mid-2000s social profile with a blue box header and mood icon.
- A terminal "whoami" card with ASCII icons.
- A trading-card layout with a holographic frame.
