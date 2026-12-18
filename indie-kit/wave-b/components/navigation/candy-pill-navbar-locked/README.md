# Candy pill navbar with a locked teaser
A row of candy pill links where one dashed [LOCKED] entry jiggles its padlock and answers each click with a new teasing line.

## What it is
A wrapping row of chunky pill-shaped links for a personal site, with the current page filled in. The last pill is a striped, dashed `[LOCKED]` button with a little CSS padlock: it leads nowhere yet, but every click shakes it, pops the padlock's shackle and writes the next teasing line in a speech bubble underneath. It is a playful way to tease a section that isn't finished.

## Seen on
- [sugarstarluxe.neocities.org](https://sugarstarluxe.neocities.org): a home page whose row of text links ends in a bracketed `[LOCKED]` entry. Ours rebuilds the idea with our own styling and adds the shake and the teasing lines.

## Anatomy
- `.ik-candy-pill-navbar-locked`: the `<nav>` root, holding the lines in `data-ik-lines`.
- `__list`: the wrapping list of pills.
- `__link`: each pill (a link, or the locked button); `aria-current="page"` marks the current one.
- `__locked` (with `__padlock`, `__shackle`, `__body`): the locked teaser button and its CSS padlock; `__locked--shake` is added while it shakes.
- `__msg`: the status line where the teasing lines appear.

## Customise
| Token | What it sets |
|---|---|
| `--ik-pill-bg` | link background and message bubble |
| `--ik-pill-text` | link text, padlock outline and message text |
| `--ik-pill-border` | pill border, press shadow and focus ring |
| `--ik-pill-hover` | link background on hover |
| `--ik-current-bg` | background of the current page's link |
| `--ik-current-text` | text of the current page's link |
| `--ik-lock-colour` | padlock body and the locked pill's stripes |
| `--ik-font` | link font |
| `--ik-msg-font` | teasing message font |
| `--ik-radius` | pill corner rounding |
| `--ik-speed` | shake duration |

Content slots: the link labels and targets, which link is current, the locked label, and the teasing lines in `data-ik-lines` (separated by `|`; they cycle in order).

## Behaviour
Each click on the locked button shows the next line from `data-ik-lines` in the status bubble and replays a short shake while the padlock's shackle lifts. Nothing is stored. With reduced motion the lines still change, but there is no shake and no hover lift.

## Accessibility
The links and the locked button are real focusable controls with a dashed focus ring. The locked button points at the message with `aria-describedby`, and the message is a polite status region, so each new line is read out. The padlock drawing is hidden from screen readers; the visible `[LOCKED]` text names the button.

## Remix ideas
- "Make it a haunted version: tombstone-shaped grey pills and a locked crypt that groans a new line each time."
- "Turn the pills into pixel-art game menu buttons, with the locked one showing a tiny 8-bit key counter."
- "Make it a stationery tab row: washi-tape tabs, and the locked one sealed with a wax-seal sticker."
