# Screenshot gallery (retro game)
A fan-page game screenshot viewer in an old desktop window: big screen, captions, thumbnails with view counters and a like button.

## What it is
The gallery every game fan site had: click a thumbnail, the shot appears on a big scanlined screen with a level badge and a caption, and every shot keeps a view count. Our six scenes are drawn as inline SVG for an invented game, Turnip Knight.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [blackmagegaming.com](https://blackmagegaming.com/) - GIF strip of classic arcade games in an Arcade section.

## Anatomy
- `.ik-screenshot-gallery-retro` - root window and token holder
- `__bar`, `__title`, `__total` - title bar and the all-shots view counter
- `__screen`, `__picture`, `__badge` - the big screen, the cloned scene, the level badge
- `__panel`, `__caption-title`, `__caption`, `__controls` - caption box with Prev, Next, like button (`__like`, `__likes`) and `__count`
- `__list`, `__item`, `__thumb` - thumbnails, each a button holding an SVG, `__tag` and `__seen`
- `__foot` - small note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | interface and counter fonts |
| `--ik-window`, `--ik-light`, `--ik-dark` | window face and bevels |
| `--ik-ink`, `--ik-accent` | text and highlight colours |
| `--ik-bar-a`, `--ik-bar-b`, `--ik-bar-text` | title bar |
| `--ik-screen` | screen backing |
| `--ik-wipe-time` | picture wipe length |

Slots: each thumbnail's SVG and its `data-title`, `data-level`, `data-caption`, `data-views` (starting count), `data-likes`; the window title; `data-ik-views-label` (the word after the numbers).

## Behaviour
Choosing a shot (click, Prev/Next, or left/right arrows) clones its SVG onto the screen, wipes it in, fills the caption and adds one view. The like button toggles one like per shot. Counts are kept in `localStorage` under `ik:screenshot-gallery-retro`, on top of the seeded numbers. With reduced motion the wipe is skipped.

## Accessibility
Thumbnails are buttons, the current one has `aria-current`, arrow keys work anywhere inside the window, and the title of the open shot is announced politely. Scene art is decorative; the caption carries the meaning.

## Remix ideas
- A pastel handheld skin with a pink shell, rounded screen and heart badge.
- A green phosphor terminal version with ASCII-framed shots.
- A film-strip layout with thumbnails along the bottom and a stamped date on each shot.
