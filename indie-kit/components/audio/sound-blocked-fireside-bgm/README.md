# Sound-blocked fireside BGM
A cosy cabin scene with a "sound is blocked" notice, a labelled background-music strip and a crackling CSS fire.

## What it is
Many hand-made sites show a small note when the browser refuses to autoplay music, then a label naming the background track. This version plays out the whole story: nothing sounds until you press "allow sound", and then a slow chord pad, a few bells and random fire crackles begin, all made live with WebAudio.

## Seen on
[underwhite.neocities.org](https://underwhite.neocities.org/home): a sound-blocked notice, a background-music label and a fireplace animation. Ours is an original rebuild of the idea, with our own art, tune and code.

## Anatomy
- `.ik-sound-blocked-fireside-bgm` - root and tokens; gets `is-allowed` and `is-playing`
- `__notice`, `__notice-text`, `__allow` - the blocked-sound bar
- `__room`, `__window`, `__sign`, `__lines` - the scene
- `__fireplace`, `__mantel`, `__hearth`, `__flame`, `__log` - the fire (the hearth bricks are pure CSS gradients coloured by `--ik-brick` and `--ik-brick-line`)
- `__tea` with `__steam`, and `__cat` - the teacup and the sleeping cat on the mantel, inline SVG; the cat breathes slowly while music plays
- `__label`, `__tag`, `__name`, `__toggle`, `__vol` - the music strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text |
| `--ik-wall`, `--ik-wall-dark` | room colours |
| `--ik-brick`, `--ik-brick-line` | fireplace |
| `--ik-flame`, `--ik-flame-hot` | flames |
| `--ik-plate`, `--ik-plate-ink` | music label |
| `--ik-notice` | notice bar |

Slots: the notice and scene text, the track name, and the chord and melody strings in script.js; `data-ik-beat` sets the tempo.

## Behaviour
No audio is made until "allow sound" is clicked. The toggle then mutes and resumes, the slider sets volume, and the music stops when the tab is hidden. Nothing is stored. To use a real file, replace the engine with an `<audio>` element and call `play()` from the same click.

## Accessibility
Real buttons with focus rings, a labelled range input, `aria-pressed` on the toggle. Reduced motion freezes the flames, falling snow, steam and the cat's breathing.

## Remix ideas
- A seaside kiosk: waves instead of flames, gull sounds as crackles.
- A pixel-art campfire at night with a star field and a lo-fi loop.
- A winter library with a green lamp and rain on the window.
