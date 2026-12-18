# Handheld clip carousel
A handheld-console video shelf: a row of nine clip icons you slide through with arrows, then play on the little screen.

## What it is
A glossy portable console whose menu is a horizontal shelf of video icons. The centred icon grows, its title appears below, and pressing Play opens a tiny player with a progress bar. Eight clips are marked as streamed, one as a file stored on the card, the way a mixed shelf of embeds and one hosted video would be.

## Seen on
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/) - a console-themed section with many embedded videos, one hosted file and arrow instructions. Ours is an original rebuild of the idea, with drawn pretend clips instead of real video.

## Anatomy
- `.ik-handheld-clip-carousel` - root, holds tokens and `data-ik-duration`
- `__console`, `__side`, `__pad`, `__action` - the shell and its buttons
- `__screen` - the 16:9 display, with `__menu` (shelf) and `__player`
- `__track`, `__item`, `__thumb`, `__name` - the sliding icon row
- `__title`, `__badge` - what is selected and whether it is streamed or a file
- `__video`, `__osd`, `__bar`, `__fill` - the player, drawn from CSS scenes

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-body`, `--ik-body-edge`, `--ik-button` | console shell and buttons |
| `--ik-screen-a`, `--ik-screen-b` | menu background gradient |
| `--ik-ink`, `--ik-accent` | text and highlight |
| `--ik-thumb`, `--ik-gap` | icon size and spacing |
| `--ik-slide-time` | slide speed |

Slots: each `li` button's `data-scene`, `data-title` and `data-kind`; `data-ik-duration`. To use real video, replace the player's `__video` div with a `<video src="...">` or an `<iframe>` and keep the buttons.

## Behaviour
Selecting an icon moves the track by setting `--ik-i`. Play swaps the shelf for the player and runs a pretend clip timer; Space pauses; Back or Escape returns. The timer stops when the tab is hidden. Nothing is stored. With reduced motion the scenes stay still and the slide is instant.

## Accessibility
Real buttons throughout, visible focus, arrow keys, a live-region title. No flashing.

## Remix ideas
- A green-tinted camcorder with a flip-out screen and a tape counter.
- A cassette-deck shelf where icons are tape spines.
- A pixel-art arcade cabinet that lists clips as "levels".
