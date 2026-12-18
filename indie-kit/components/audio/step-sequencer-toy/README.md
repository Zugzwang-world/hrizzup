# Step sequencer toy
A pocket groovebox with four tracks of 16 pads that loops a beat you draw.

## What it is
Tap squares to switch notes on across four rows (kick, snare, hat, bleep), press PLAY and the loop starts. A heavy outline walks along the steps in time. Each bleep pad picks a random note from a small minor scale when you set it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-step-sequencer-toy` - root with `data-ik-steps` and `data-ik-tempo`
- `__top`, `__name`, `__tag`, `__bpm` - header and tempo readout
- `__board` - holds one `__row` per track, each with `__label` and `__steps` of `__step` buttons
- `__controls` - `__play`, `__clear`, `__demo`, `__tempo`, `__volume`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | type |
| `--ik-body`, `--ik-body-dark`, `--ik-pad-edge`, `--ik-ink` | case and outlines |
| `--ik-pad-off` | unlit pad |
| `--ik-head` | play button and readout ink |
| `--ik-kick`, `--ik-snare`, `--ik-hat`, `--ik-bleep` | lit pad colour per row |

Slots: title and tagline, `data-ik-tempo`, `data-ik-steps` (4 to 16), and the `DEMO` pattern in `script.js`.

## Behaviour
Notes are scheduled slightly ahead of time on the audio clock so the beat stays steady; a second timer moves the playhead to match. The pattern and tempo are saved in `localStorage` under `ik:step-sequencer-toy`. Playback stops when the tab is hidden. Under reduced motion the playhead updates less often.

## Accessibility
Real buttons with row and step names and `aria-pressed`, labelled sliders, visible focus rings. The playhead is an outline, never a flash.

## Remix ideas
- A glow-in-the-dark neon grid for a vaporwave page.
- Four animal voices instead of drums, one animal per row.
- A one-row, eight-step doorbell composer for a contact page.
