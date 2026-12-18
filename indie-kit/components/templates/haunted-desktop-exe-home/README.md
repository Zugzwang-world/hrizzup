# Haunted desktop .exe home
A creepy-cute old-desktop home page for an artist, where characters are programs and errors are story.

## What it is
A starter home page: a hazard-striped work-in-progress banner, retro banners, image buttons for five invented characters, a row of desktop icons, windows whose headings are file names, glitching and corrupted text, an enter sequence and an error dialog, ending in a slash-separated footer nav.

## Seen on
[ohmi.art](https://ohmi.art) - borrows the centred stack structure and the horror-tinged old-desktop mood. All characters, text and art here are original.

## Anatomy
1. `__wip` - work-in-progress banner (`under-construction-banner`)
2. `__banners` - decorative strips
3. `__charnav` - character image buttons (`icon-button-nav`)
4. `__desktop` - desktop icons (`desktop-icons-grid`)
5. `__window` with `__glitch` and `__corrupt` - program-named window and glitched text (`corrupted-text-hover`, `filename-exe-headings`)
6. `__window--enter` - enter sequence (`splash-enter-page`)
7. `__popup` - error dialog (`dialog-error-popup`)
8. `__footer` - slash nav (`footer-link-bar`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | desktop colour |
| `--ik-surface`, `--ik-border`, `--ik-shadow` | window faces and bevels |
| `--ik-text` | window text |
| `--ik-accent` | error colour |
| `--ik-title` | title bar |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: each icon's `data-msg`, the window texts, the character names.

## Behaviour
Clicking an icon opens the error dialog with that icon's message; the second OK pretends not to work once. ENTER steps through four numbered frames while the eye opens, then shows a dialog; it becomes LEAVE to reset. Reduced motion removes flicker and glitch animation and shortens the sequence.

## Accessibility
Real buttons and links; the dialog gets focus, uses `role="alertdialog"` and closes on Escape; the glitch text is readable while still and the layers are decorative.

## Remix ideas
- A cheerful early-2000s desktop with bright wallpaper and mascots instead of ghosts.
- A "lab terminal" with green screen and experiment names as programs.
- A music-maker's desktop where each icon is a track.
