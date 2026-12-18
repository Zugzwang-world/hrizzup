# Button wall (88x31)
A board of twelve neighbour buttons at the classic 88x31 size, each drawn in CSS with its own pattern, plus a shuffle.

## What it is
The friends-and-neighbours page staple: a cluster of tiny banner buttons. Here there are no image files; each button is a coloured box with a CSS pattern (stripes, checks, dots, rays, bricks, stars...) and a text plate, all invented.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [artivadar.neocities.org](https://artivadar.neocities.org/) - Wall of about 130 88x31 buttons titled 'Sites that are way cooler than mine'.
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/) - Wall of about 30 small buttons to neighbour sites.
- [plasticdino.net](https://plasticdino.net/) - About twenty 88x31 buttons linking to friend sites and webring-style neighbours.
- [scenemime.neocities.org](https://scenemime.neocities.org/) - Wall of about 60 indie site buttons titled Cool Indie Websites!.
- [sweetheartmemory.neocities.org](https://sweetheartmemory.neocities.org/home) - Densest part of the page: a wrapping field of small badge buttons in varied sizes and styles.
- [thenitpickycat.neocities.org](https://thenitpickycat.neocities.org/) - Grid of roughly a hundred 88x31 neighbour buttons in an 'Other Websites' box.

## Anatomy
- `.ik-button-wall-88x31` - root board and token holder
- `__title`, `__intro` - heading and note
- `__grid` - list of buttons, auto-filling 88px columns
- `__btn` - one 88x31 link; `data-p` picks the pattern, a modifier class such as `__btn--toast-club` sets its `--ik-bg`, `--ik-pat`, `--ik-plate`, `--ik-fg`
- `.ik-button-wall-88x31--big` - optional: magnifies the whole board by `--ik-zoom` on screens 860px and wider, so the pixels read at a glance
- `__txt` - the text plate
- `__bar` with `__status` and `__shuffle`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-pixel-font` | heading and button fonts |
| `--ik-board`, `--ik-ink`, `--ik-edge` | board colours |
| `--ik-gap` | spacing between buttons |
| `--ik-wiggle` | hover wiggle time |
| `--ik-bg`, `--ik-pat`, `--ik-plate`, `--ik-fg` | per-button colours, set in each `__btn--<name>` class |
| `--ik-zoom` | magnification for the `--big` variant |
| `--ik-focus` | keyboard focus outline |

Slots: board title and intro, and each `<li>` (copy one, change `data-p`, `data-ik-site`, the colours and the two text lines). Patterns: stripes, checker, dots, grad, grid, rays, scan, zig, brick, diag, plain, stars.

## Behaviour
Clicking a demo button shows a message in the status line instead of leaving the page (use real `href`s and remove that handler on a live site). Shuffle randomly reorders the wall. Hover or keyboard focus wiggles a button for a third of a second; reduced motion turns this off. Nothing is stored.

## Accessibility
Each button is a link with readable text on a solid plate (every pair is above 4.5:1), a visible focus outline, and a polite status message.

## Remix ideas
- Add a 31px marquee scrolling "link me!" along the bottom of the board.
- A glossy 2000s version with gel highlights and rounded corners.
- A pixel-art cork board where each button is pinned at a slight tilt.
