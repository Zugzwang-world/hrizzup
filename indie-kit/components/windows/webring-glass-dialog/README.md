# Webring glass dialog
Webring navigation as a translucent glass dialog with an icon and Previous, Random and Next buttons, floating over the member page it steers.

## What it is
A webring widget in the style of an early-2010s desktop dialog box: a frosted-glass frame with a glowing title, a white body with a ring icon, a blue main instruction, and a button strip with Previous, Random and the default Next. Pressing a button changes which ring member the faux browser behind it is showing. The dialog can be dragged by its title bar, closed with the red button, and brought back from the taskbar.

## Seen on
[foggybear42.site](https://foggybear42.site/) shows its webring navigation as a glassy late-2000s desktop dialog with an icon and Previous, Random and Next buttons. Ours is an original rebuild of the idea, with our own colours, icon and ring members, and no system artwork.

## Anatomy
- `.ik-webring-glass-dialog` - the whole desktop and root; `data-ik-ring` names the ring
- `__bokeh` - wallpaper lights
- `__browser`, `__bhead`, `__addr`, `__page` (`__site`, `__tag`, `__art`, `__blurb`, `__member`) - the member page behind
- `__dialog` with `__titlebar` (`__mini`, `__ttl`, `__close`), `__client`, `__body` (`__icon`, `__text`, `__lead`, `__sub`, `__help`) and `__foot` with `__btn` (`--default` for Next)
- `__taskbar`, `__orb`, `__task`, `__clock` - the bar that reopens the dialog

## Customise
| Token | Controls |
|---|---|
| `--ik-sky-a`, `--ik-sky-b` | wallpaper colours |
| `--ik-glass`, `--ik-glass-edge`, `--ik-frame-dark` | the glass frame |
| `--ik-title-ink` | title text |
| `--ik-lead` | main instruction colour |
| `--ik-client`, `--ik-foot` | body and button strip |
| `--ik-glow` | the default button's glow |
| `--ik-font` | font |

Slots: the ring name, the dialog text, and the `MEMBERS` list at the top of `script.js` (name, address slug, tagline, blurb, colour hue). A real ring would fill the browser area with an actual link instead.

## Behaviour
Next and Previous wrap around; Random never repeats the current site. The current member is remembered in `localStorage` under `ik:webring-glass-dialog`. The dialog drags by its title bar and stays inside the desktop. Glass uses `backdrop-filter`, and falls back to a plain tinted frame where unsupported. Nothing animates except a short colour fade on the page.

## Accessibility
`role="dialog"` with a label, native buttons, visible dotted focus, Left and Right arrows when the dialog itself is focused, Escape to close. A polite status line announces each move. Text sits on the white body at high contrast.

## Remix ideas
- A pixel-art dialog from an imaginary 1995 desktop with a beveled grey frame.
- A paper index card ring navigator with a rubber stamp for Next.
- A mobile-friendly bottom sheet with large thumb-sized Previous, Random and Next buttons.
