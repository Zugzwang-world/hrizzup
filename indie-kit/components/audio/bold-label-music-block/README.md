# Bold label music block
A plain homepage music box: bold "album:" labels over lists of track links, and a tiny pop-out player appears when you click one.

## What it is
The humblest music section: bold labels, album names, track names as links. On the original idea the links lead to a separate player page; here a small pop-out panel opens inside the box instead, with pause and stop, and an ordinary link to a full player page stays in the intro.

## Seen on
- [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/): the music block is a bold-labelled text list of albums and tracks linking to a separate web player page. Ours is an original rebuild of the idea, with our own copy and a built-in pop-out.

## Anatomy
- `.ik-bold-label-music-block` - root and tokens
- `__head`, `__intro` - heading and intro line
- `__list` (a wrapping grid of albums), `__group` (one dashed album box), `__album` (the bold label) with an optional `__new` tag, `__dd`, `__tracks`, `__track` links and `__len` running times
- `__note` - a one-line aside under the albums
- `__pop` with `__bar`, `__close`, `__now`, `__ctl` (`__toggle`, `__stop`) - the pop-out player, which appears under the albums, aligned right

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink`, `--ik-border` | box |
| `--ik-link`, `--ik-visited` | links |
| `--ik-label` | bold labels |
| `--ik-pop`, `--ik-pop-bar` | pop-out |
| `--ik-font` | font |

Slots: albums and tracks (each link has `data-n`, `data-title`, `data-album`), the running time after each link, the `new!` tag, the aside note.

## Behaviour
Clicking a track synthesizes a short riff (different per track) with WebAudio, shows the pop-out, and marks the track with a triangle. Pause and stop work; the x closes and stops. Nothing is stored or animated.

## Accessibility
Semantic list, keyboard-operable links and buttons, polite now-playing text, visible focus, AA contrast.

## Remix ideas
- A zine layout with typewriter labels and rubber-stamp year marks.
- Terminal `ls` style listing with the player as a status line.
- Collapse each album under a `<details>` toggle.
