# Cassette insert (J-card)
A mixtape J-card with cover art, spine and a two-sided tracklist, plus a cassette whose label and reels respond.

## What it is
The folded paper that lives in a cassette case, laid flat: front cover, spine and the tracklist panel. Use it for a playlist, a discography entry or a "what I'm listening to" box. Choosing a track writes it on the cassette label and spins the reels. No audio is included; this is the look only.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cassette-j-card` - root with tokens; `data-side` is `a` or `b`
- `__card` - three-part grid: `__front` (`__art`, `__titles`, `__stick`), `__spine`, `__back`
- `__back`: `__tabs` with `__side-btn`s, `__tracks` lists (one per side) of `__track` buttons, `__credits`
- `__deck`: `__tape` (the cassette SVG with `__label-*` text and `__reel` groups) and `__play`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and title font stacks |
| `--ik-paper`, `--ik-ink` | tracklist paper and ink |
| `--ik-hot`, `--ik-sun` | cover red and accent yellow |
| `--ik-spine` | spine colour |
| `--ik-spin-time` | reel spin period |

Slots: titles, the cover SVG, the two tracklists, credits and the cassette label text.

## Behaviour
Side buttons swap the visible tracklist and the letter on the cassette. A track button marks itself pressed, writes its title on the label and starts the reels; the play button toggles the reels. Nothing is stored. To drive real audio, call `play()` on an `audio` element inside the track click handler. Reduced motion stops the reels.

## Accessibility
All controls are native buttons with `aria-pressed` and visible focus. The inactive side is `hidden`. The cassette drawing carries a text label. Dark indigo on cream passes contrast; the layout stacks on narrow screens.

## Remix ideas
- A minimal Swiss-style card in black and one neon ink.
- A gothic death-metal demo tape with photocopied collage art.
- A kawaii pastel mix with sticker spine and heart-shaped reels.
