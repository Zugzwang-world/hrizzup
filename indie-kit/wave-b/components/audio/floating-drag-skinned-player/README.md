# Floating drag skinned player
A compact skinned desktop-style music player that floats over the page, drags by its stripy bar, rolls up, and plays synthesized tunes.

## What it is
A little chunky media player in the style of old desktop skins: a striped title bar, a dark display with a bouncing equaliser, track name and clock, three bevelled transport buttons and a volume slider. It floats in the corner of its parent, and visitors can drag it anywhere inside that parent or roll it up into just its title bar.

## Seen on
- [controlcoreangel.neocities.org](https://controlcoreangel.neocities.org): a desktop-style music player floats over the home page, with a footer joke that you can drag it if it is in the way. Ours is an original rebuild of the idea with its own skin, tunes and code.

## Anatomy
- `.ik-floating-drag-skinned-player`: the root and casing; floats top-right of its positioned parent from 700px wide, sits in the flow below that.
- `__bar` with `__grip` (drag handle, a button) and `__shade` (roll-up toggle).
- `__body`: everything that rolls away.
- `__screen` with `__eq` (equaliser bars), `__readout`, `__track` and `__time`.
- `__controls` with `__ctl` buttons: `__prev`, `__play`, `__next`.
- `__vol` and `__range`: the volume slider.
- `--playing`: modifier added while music plays.

## Customise
| Token | What it sets |
|---|---|
| `--ik-body` | player casing |
| `--ik-face` | button faces and small labels |
| `--ik-screen` | display background |
| `--ik-glow` | display text |
| `--ik-warm` | clock, equaliser tips and focus ring |
| `--ik-ink` | button text and drop shadow |
| `--ik-edge` | bevel colour |
| `--ik-stripe` | stripes on the title bar and slider |
| `--ik-font` | font stack |
| `--ik-speed` | equaliser speed |
| `--ik-width` | player width |

Content slots: the player's name on the grip, the `TRACKS` list (names and MIDI notes) at the top of `script.js`, and `data-ik-tempo` on the root (60 to 220).

## Behaviour
- Play starts a short looping tune synthesized with WebAudio (never before a click); Stop ends it, and it also stops when the tab is hidden.
- The arrows switch tracks; the slider sets the volume live.
- Dragging the grip moves the player with a transform, clamped so it never leaves its parent; arrow keys on the grip move it 10px (40px with Shift).
- The square button rolls the body up into the bar and back.
- Nothing is stored.

## Accessibility
Every control is a real button or input with a visible warm focus ring. The track name is a live region, the roll-up button uses `aria-expanded`, and the grip has a label that explains dragging and arrow keys. With reduced motion on, the equaliser holds still while music plays. Display text is bright on near-black, well above 4.5:1.

## Remix ideas
- "Make it a pink bubble-gum skin with a heart-shaped play button and sparkly equaliser."
- "Give it a brushed-metal skin with a tiny scrolling song title and an LED clock."
- "Turn it into a gothic music box: black lacquer casing, gold trim and a candle flame for the equaliser."
