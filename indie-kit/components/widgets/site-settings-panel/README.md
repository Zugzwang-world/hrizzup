# Site settings panel
Three on/off switches for animations, sound and cursor sparkles, with a live preview pad that reacts at once.

## What it is
A "settings.exe" card in neon arcade colours. Switches change data attributes on the root, a preview pad shows the effect (drifting stars, a wobbling logo, sparkles behind the pointer) and "restore defaults" puts everything back.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [frammyjammy.com](https://frammyjammy.com/settings) - Dedicated page of three toggle buttons: pause all flashing animation, switch CRT scanline/shadow effects, and hide sidebar screens and rainbow text, each with…
- [melonking.net](https://melonking.net/melon.html) - Traffic-light icon toggles colour, a radio icon toggles sound, a monitor icon switches to a Classic version.
- [neocities.corru.observer](https://neocities.corru.observer/) - Visual preferences as two-option toggles: quality, interface size, palette, backdrop intensity, widescreen, plus control preferences.
- [petrapixel.neocities.org](https://petrapixel.neocities.org/) - Four small GIF toggles at the top for dark mode, font, reduced motion and sounds, plus skip-to-content link.
- [ransei.neocities.org](https://ransei.neocities.org/) - A note explains how to disable animations and GIFs before entering.
- [skep.place](https://skep.place/) - Footer toggles for light/dark, a 'Radioactive' mode and OpenDyslexic font.

## Anatomy
- `.ik-site-settings-panel` - root; `data-ik-motion`, `data-ik-sound`, `data-ik-cursor` hold the live state (`on` or `off`)
- `__head`, `__title`, `__sub` - heading
- `__list`, `__row`, `__name`, `__desc` - one row per setting
- `__switch` and `__knob` - the toggle (`role="switch"`, `data-ik-key`)
- `__preview`, `__pad`, `__stars`, `__logo`, `__spark` - the live preview
- `__status`, `__reset` - polite message and restore button

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-card` | panel and row backgrounds |
| `--ik-line` | neon outline, focus ring |
| `--ik-hot` | switch-on colour and accent |
| `--ik-text`, `--ik-muted` | main and quiet text |
| `--ik-off` | switch-off colour |
| `--ik-font` | font |
| `--ik-switch-time` | switch slide time |

Slots: setting names and descriptions, starting state through the three data attributes. To make a real site follow the switches, read the root's data attributes (or `body`'s) from your own CSS and JS.

## Behaviour
The first visit follows the visitor's reduced-motion preference: animations and sparkles start off. Switch states are saved in `localStorage` under `ik:site-settings-panel`. Sound uses WebAudio and is only created after a click or key press while sound is on; nothing plays by default. Sparkles follow a mouse or pen over the pad, burst on press, and burst from the middle on a key press while the pad is focused; they are ignored for touch.

## Accessibility
Switches are real buttons with `role="switch"` and `aria-checked`, labelled by their row text. A polite status line announces changes. The preview pad is focusable so keyboard users can test the effects. Reduced motion stops stars, wobble and slides.

## Remix ideas
- A pastel "cozy mode" panel with a rainbow cursor trail option.
- A win9x-look options dialog with check boxes and an OK button.
- Add a font-size slider and a "calm mode" that sets everything off at once.
