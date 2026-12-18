# Music gate (enter splash)
A full-page "Start with music playing?" gate with two ENTER buttons, shown before the site is usable.

## What it is
The old-web courtesy prompt: before anything loads for real, the visitor picks music or silence. The site behind is blurred and inert until they choose; afterwards a small music toggle stays on the page and a link returns to the gate. Music is a short synthesized loop and only starts from the click, so browsers never block it.

## Seen on
- [ichomancer.com](https://ichomancer.com/) - a "start with music playing?" prompt with an ENTER button appears before the site loads. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-music-gate-enter-splash` - root, holds tokens and `data-ik-volume`
- `__site` - the whole page behind the gate (`__masthead`, `__nav`, `__body`, `__card`)
- `__mini`, `__toggle`, `__again` - the music toggle and the "back to the gate" button
- `__gate` - the modal overlay; `__frame`, `__question`, `__hint`, `__choices`, `__enter` (and `--quiet`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-ink` | body text |
| `--ik-glow` | glowing accent colour |
| `--ik-brass-light`, `--ik-brass-mid`, `--ik-brass-dark` | bevelled frame and buttons |
| `--ik-panel` | cards behind the gate |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-fade-time` | gate fade and blur duration |

Slots: question, hint, button text, the site markup inside `__site`, `data-ik-volume`.

## Behaviour
Choosing music builds a WebAudio loop (triangle lead, sine bass) and starts it; choosing silence just opens the site. The last choice is remembered under `ik:music-gate-enter-splash` only to pre-focus the matching button; the gate always shows. Music pauses when the tab is hidden. To use a real file, replace the `play`/`stop` functions with an `<audio>` element's `play()` and `pause()`.

## Accessibility
`role="dialog"` with `aria-modal`, Tab cycles between the two buttons, the site is `inert` while gated, focus moves to the toggle afterwards. Reduced motion removes fades and the bobbing note.

## Remix ideas
- A neon arcade "INSERT COIN" gate with a pixel font.
- A pastel diary cover that opens like a book instead of fading.
- A terminal login prompt: `play music? [y/n]`.
