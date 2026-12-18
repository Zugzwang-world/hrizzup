# Tooltip and balloon help
Yellow hover tooltips plus cartoon-style speech balloons for help and tray notices, inside a grey control-panel window.

## What it is
Two kinds of little help text from the era of grey desktop software. A tooltip is a flat yellow strip that appears after a short wait when you hover or tab to a control. A balloon is a rounded notice with a tail, a title, an info badge and a close button, opened from a "?" button or from the tray icon.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [blackmagegaming.com](https://blackmagegaming.com/) - Desktop-style game icon in footer with tooltip showing a fake file path.
- [kopawz.neocities.org](https://kopawz.neocities.org/) - Site button with tooltip warning against hotlinking.

## Anatomy
- `.ik-tooltip-balloon` - root, the whole scene; holds tokens and `data-ik-*` settings
- `__window`, `__titlebar`, `__toolbar`, `__body` - the bevelled window the demo lives in
- `__tool`, `__btn`, `__input`, `__check` - controls; any element with `data-ik-tip="..."` gets a tooltip
- `__tip` - the single shared tooltip element, moved and filled by the script
- `__anchor` - positioning wrapper around a balloon's opener
- `__balloon` (`--side`, `--tray`) with `__close`, `__btitle`, `__icon`, `__btext` - the balloon parts
- `__taskbar`, `__tray`, `__trayicon`, `__clock` - the bottom strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-face`, `--ik-light`, `--ik-dark`, `--ik-darker` | window face and bevel edges |
| `--ik-title-a`, `--ik-title-b` | title bar gradient |
| `--ik-tip-bg`, `--ik-tip-ink` | tooltip and balloon colours |
| `--ik-ink` | body text |
| `--ik-delay` | fade-in time |

Slots: every `data-ik-tip` text, the balloon titles and texts, `data-ik-delay` (ms before a tooltip shows) and `data-ik-autoclose` (ms until a balloon closes itself, 0 for never).

## Behaviour
Hover or keyboard focus starts a timer; when it ends the shared tooltip is filled, placed under the control and kept inside the root. Leaving, blurring or pressing a mouse button hides it. Balloon openers toggle their balloon, which closes with its x, with Escape, or by itself after the autoclose time. Nothing is stored. Reduced motion removes the fade.

## Accessibility
The tooltip has `role="tooltip"` and is linked with `aria-describedby` while it shows, for keyboard focus as well as hover. Openers use `aria-expanded` and `aria-controls`; balloons are `role="status"`. Escape closes everything and focus returns to the opener.

## Remix ideas
- A pixel-art RPG version where the tooltip is a parchment label with a quill icon.
- A dark terminal skin with green bordered tips and a blinking block cursor in balloons.
- Pastel kawaii balloons with a heart for the tail and sparkles on the title.
