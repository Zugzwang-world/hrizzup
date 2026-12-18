# Hover sound blip
A synth-style menu of eight keys that each play a soft blip on hover or focus, once the visitor opts in.

## What it is
A navigation menu dressed as a little 1980s synthesiser. Sweeping the pointer or tabbing across the keys plays one note each from a rising scale; the LCD names the note. Sound starts off. A switch, a volume slider and a voice picker (square, triangle, sine, saw) sit above the keys.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [bridget.party](https://bridget.party/roomfall) - Each object has its own sound (door creak, piano, PC startup, drawer, calendar flip, vent) tied to hover or click, over an ambient room tone.

## Anatomy
- `.ik-hover-sound-blip` - root, tokens
- `__top` > `__title`, `__lcd` (`__lcd-note`, `__lcd-text`) - heading and display
- `__controls` > `__switch` (with `__led`), `__vol`, `__wave`
- `__pads` > `__pad` - links; `data-ik-step` is the semitone above middle C
- `__foot` - caption

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-case`, `--ik-case-dark` | the synth's body |
| `--ik-wood` | the side cheeks |
| `--ik-ink` | text colour |
| `--ik-pad`, `--ik-pad-lit`, `--ik-pad-text` | keys at rest, lit, and their text |
| `--ik-lcd`, `--ik-lcd-ink` | display |
| `--ik-led` | power light |

Slots: each key's label, subtitle and `data-ik-step`; the title; the LCD messages in `script.js`.

## Behaviour
Nothing makes a sound, and no audio context exists, until the Sound switch is pressed. After that, pointer entry and keyboard focus on a key play a short enveloped oscillator note (about 160 ms), rate-limited so a fast sweep stays gentle. Clicking marks a key current. Volume and voice are saved in `localStorage` under `ik:hover-sound-blip`; the on/off switch is not. Reduced motion removes the key-press transition.

## Accessibility
Sound is opt-in with a real toggle button (`aria-pressed`) and a volume control. Keys are links with a visible focus state and an `aria-current` marker. The LCD is a polite live region. No sound is the default, and no information depends on it.

## Remix ideas
- A kawaii xylophone menu with pastel bars and a sine "pling".
- A terminal menu where each command beeps like an old modem.
- A piano-key row along the bottom of the page for a music fan site.
