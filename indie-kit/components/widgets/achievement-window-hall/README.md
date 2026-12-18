# Achievement window and hall of fame
A retro window with a close box listing achievement categories you can really unlock, beside a hall of fame of generated pixel avatars.

## What it is
A chunky desktop-style window called Trophy Room. On the left, achievements in four categories (exploring, collecting, friendly, secret) with a progress bar; unlocking happens through play: open the window, visit every tab, grab the gold star, press the title three times, wave at the hall. On the right, a hall of fame of invented champions whose 8 by 8 pixel faces are drawn from a seed.

## Seen on
- [lilithpup.dev](https://lilithpup.dev/) - a window-style modal with a close icon, achievement categories and a hall of fame with pixel avatars. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-achievement-window-hall` - root; `data-ik-open` is `true` or `false`
- `__launch` - the desktop icon that reopens the window
- `__window`, `__titlebar`, `__title`, `__close` - the window frame
- `__progress`, `__meter` - count and bar
- `__tabs`, `__tab`, `__list`, `__item` - categories and achievements
- `__hall`, `__champs`, `__champ`, `__avatar`, `__wave` - hall of fame
- `__toast` - the unlock message

## Customise
| Token | Controls |
|---|---|
| `--ik-face`, `--ik-ink`, `--ik-frame` | window colours |
| `--ik-title-a`, `--ik-title-b` | title bar stripes |
| `--ik-gold`, `--ik-locked`, `--ik-ok` | badge and progress colours |
| `--ik-panel` | tabs and hall background |
| `--ik-font` | font |

Slots: each `li` with `data-cat` and `data-id` (unlock rules live in script.js), the hall entries and their `data-seed`.

## Behaviour
Unlocked ids are saved in `localStorage` (`ik:achievement-window-hall`). Unlocking shows a short toast. Closing hides the window and shows the launcher; Escape closes. Reset clears everything and awards the last trophy. Avatars are built as small inline SVGs from a seeded generator. Reduced motion removes the pop-in and hop.

## Accessibility
Dialog role with a labelled title, real buttons, focus moved into and out of the window, polite toast, status written as words.

## Remix ideas
- Gothic version with bone-white badges, candles and a crow avatar set.
- Swap the pixel faces for hand-drawn animal portraits on a cork board.
- Add rarity tiers with differently coloured badge rings.
