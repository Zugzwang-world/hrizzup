# Emoji theme buttons with poll
Five emoji buttons restyle the whole page, with a matching "which theme stays" poll that shows live bars.

## What it is
A row of five big emoji buttons that each switch the page into a different mood (blossom, wave, lemon, moon, arcade). Below, a small poll lets visitors vote for the theme they like best, with percentage bars that update at once.

## Seen on
- [nenrikido.neocities.org](https://nenrikido.neocities.org/): five emoji buttons switch the whole theme, with a matching theme poll. Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-emoji-theme-buttons-poll` - root and page shell; `data-ik-theme` holds the current theme
- `__picker`, `__prompt`, `__buttons`, `__btn` - the emoji row
- `__page`, `__title`, `__mood`, `__text` - sample content
- `__poll`, `__poll-title`, `__bars` (rows built by script: `__bar`, `__track`, `__fill`), `__vote`, `__thanks`

## Customise
| Token | Controls |
|---|---|
| `--ik-page`, `--ik-surface` | backgrounds |
| `--ik-text`, `--ik-border` | text and outlines |
| `--ik-accent`, `--ik-accent-ink` | buttons, bars, title and the text on them |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-shift-time` | theme change fade |

Slots: content text, and the `THEMES` list at the top of `script.js` (id, emoji, name, seed votes). A theme also needs a `[data-ik-theme="id"]` token block and a button.

## Behaviour
Clicking an emoji sets `data-ik-theme`. "Vote" records the current theme as your vote and redraws the bars: a real poll would post to a server, here the seeded counts plus your single vote stand in. Theme and vote persist in `localStorage` (`ik:emoji-theme-buttons-poll`). Reduced motion removes the fades and wiggles.

## Accessibility
Buttons have visually hidden names and `aria-pressed`. The thank-you line is a status region. Colours keep 4.5:1 contrast in every theme.

## Remix ideas
- Seasonal emoji: leaf, snowflake, sun, umbrella, pumpkin.
- A poll that decides the next theme and shows a countdown to the switch.
- Replace emoji with pixel stickers for a scrapbook look.
