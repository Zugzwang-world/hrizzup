# Pastel .exe window-stack home page
A laptop ghost's pastel home page: striped banner, then file-named windows for cam, profile, old accounts, diary with night mode and buttons.

## What it is
A complete starter home page for a soft, extremely-online personal site. Every box is a little desktop window named like a file (`cam.exe`, `profile.txt`, `diary.txt`), stacked under a candy-striped banner. The invented owner is pip, a ghost who moved into an old laptop. It has a working cam window with a live clock, a wave button and a synthesized "say hi" chirp, and a night-mode switch that remembers your choice.

## Seen on
- [uraincandy.neocities.org](https://uraincandy.neocities.org): borrowed the stack of boxes titled like .exe and .txt files (banner, webcam, about, abandoned socials, main text with a dark-theme switch, footer buttons, emoticon goodbye) and its clingy, cheerful mood. All words, names and art here are our own.

## Anatomy
Sections in order, each with the kit pattern it stands for:

1. `__banner`: site-banner-image (kicker, title, tagline, chips, a floating ghost drawn in SVG)
2. `__cam`: webcam-frame (`__cam-screen` scene, `__cam-rec`, `__cam-time`, `__cam-status`, `__cam-controls`)
3. `__profile`: about-me-card (`__profile-handle`, `__facts`, `__profile-quote`)
4. `__socials`: abandoned-socials-list (`__socials-list`, `__socials-note`)
5. `__diary`: intro-text-window, with theme-toggle-light-dark (`__theme`), notice-warning-boxes (`__notice`) and credits-line (`__credits`)
6. `__buttons`: button-wall-88x31 (`__wall`, `__b88` with `--candy`, `--ink`, `--sky`, `--dots`, `--lilac`, `--check`) and footer-link-bar (`__links`)
7. `__signoff`: emoticon-sign-off

Every boxed section shares the window chrome: `__win`, `__bar`, `__bar-title`, `__bar-btns`, `__body`. The root `.ik-pastel-exe-window-stack` is the page shell; `--night` swaps the colour tokens.

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page background and checker base |
| `--ik-panel` | window face |
| `--ik-ink` | main text |
| `--ik-muted` | labels, notes and credits |
| `--ik-pink` | title bars, chips, stars and accents |
| `--ik-lilac` | title bar fade, ghost and buttons |
| `--ik-sky` | banner stripes, halo, cam clock and buttons |
| `--ik-border` | outlines, hard shadows and the cam room |
| `--ik-bar-ink` | text on pink, lilac and sky |
| `--ik-font-ui` | title bars, buttons and labels |
| `--ik-font-text` | body text |
| `--ik-font-display` | banner title and diary heading |
| `--ik-radius` | window corner rounding |
| `--ik-speed` | hover and theme transition speed |

Night mode is the same tokens redefined on `.ik-pastel-exe-window-stack--night`. Slots: banner words and chips; cam statuses (in `script.js`) and labels; profile facts; old accounts; diary text, notice and credits; the 88x31 buttons and links; the goodbye; `data-ik-theme="night"` to start dark.

## Behaviour
- The night-mode button swaps the theme and stores `day` or `night` in `localStorage` under `ik:pastel-exe-window-stack:theme`.
- The cam clock ticks every second and pauses while the tab is hidden.
- "wave at pip" makes the ghost wave and changes the status line; "say hi" plays a two-note WebAudio chirp at the slider's volume, only after a click.
- With reduced motion the float, the REC blink and the wave animation stop (the arm just lifts), and the clock shows hours and minutes only, updated every 15 seconds.

## Accessibility
Real buttons, a labelled range input and real links, all with a dashed focus ring. The cam scene has a text description and the status line is a polite live region. Text meets 4.5:1 in both day and night colours. Nothing flashes; the REC dot dims once every two seconds.

## Remix ideas
- Mint and peach "cottage computer" version with a cat on the cam and wooden title bars.
- Gothic night-only version: black windows, blood-red title bars, a bat on the cam, "coffin.exe" boxes.
- Y2K chrome version with glossy silver bars, a bubble font and the buttons wall turned into a scrolling marquee.
