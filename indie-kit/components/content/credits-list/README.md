# Credits list
Film-style rolling end credits for a website, with roles, names, special thanks and a pause button.

## What it is
A thank-you page that rolls like the end of a movie: roles in small gold capitals, names beneath, a starry screen behind them.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aacil.neocities.org](https://aacil.neocities.org/) - Long list of image artists with licence badge.
- [altalenae.neocities.org](https://altalenae.neocities.org/) - Italic Source lines paired with drawings, crediting each artwork.
- [bootlegdomain.neocities.org](https://bootlegdomain.neocities.org/) - Footer credit linking the free layout source.
- [cco0orn.neocities.org](https://cco0orn.neocities.org/) - Credits for the floating image, flakes and cursor.
- [clubnintendoarchives.neocities.org](https://clubnintendoarchives.neocities.org/) - Footer credits for creator and graphics, art portfolio link and fansite disclaimer.
- [eggramen.neocities.org](https://eggramen.neocities.org/) - Credits link.

## Anatomy
- `.ik-credits-list` - root, tokens, `data-ik-paused`
- `__bar` with `__title` and `__btn` (pause/play)
- `__window` - the viewing area (focusable)
- `__roll` - the moving content
- `__film`, `__group` (a `dl` of role and name), `__head`, `__names`, `__end`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | credits font |
| `--ik-bg`, `--ik-text` | screen and name colours |
| `--ik-role`, `--ik-head` | role labels and headings |
| `--ik-border` | frame |
| `--ik-speed` | seconds per roll |
| `--ik-height` | window height |

Slots: every role, name and thank-you line.

## Behaviour
The roll loops with CSS. The script handles the pause button and pauses while the window is hovered or focused. Nothing is stored. With reduced motion it starts paused as a plain scrollable list.

## Accessibility
Window is a labelled, focusable region; button reports `aria-pressed`. Content stays in reading order as real lists.

## Remix ideas
- A pixel-font game-over credits screen with a 'press start' button.
- A cosy handwritten letter that scrolls on lined paper.
- A horizontal marquee of thank-yous in a footer.
