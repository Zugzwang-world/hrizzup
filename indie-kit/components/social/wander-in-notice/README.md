# Wander-in notice
A small dialog that tells visitors what to expect before they browse.

## What it is
A tiny retro "welcome" window. It says some pages play music, that the site is best on a desktop at around 90% zoom, and signs off with the year the site started being hosted. The demo adds a slider so a visitor can see what the zoom does to a mini page.

## Seen on
- [hellokittyminigun.neocities.org](https://hellokittyminigun.neocities.org/) - a short note about autoplaying music and the best zoom, ending with a hosted-since line. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-wander-in-notice` - root (`data-ik-best`, `data-ik-since`)
- `__window`, `__bar`, `__title`, `__body`, `__foot` - the dialog
- `__list` - the two notice lines with `__glyph` icons
- `__tester`, `__zoom`, `__read`, `__preview`, `__mini` - the optional zoom tester
- `__ok`, `__set`, `__again` - buttons

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-face`, `--ik-light`, `--ik-dark`, `--ik-black` | the window bevel |
| `--ik-bar-a`, `--ik-bar-b` | title bar gradient |
| `--ik-ink`, `--ik-accent`, `--ik-sweet` | text, icon and notch colours |

Slots: the notice sentences, the mini page, `data-ik-best`, and the footer line. Delete `__tester` if you only want the text.

## Behaviour
The slider scales the mini page and updates the readout. "Set zoom" jumps to the best value. "OK, let me in" hides the window, leaving a link to bring it back; the state is kept in `localStorage` under `ik:wander-in-notice`.

## Accessibility
The slider has a visible label and a live `output`. Buttons are real buttons with a clear focus ring. The preview is `aria-hidden`.

## Remix ideas
- A pastel sticker-note version pinned to the corner.
- A terminal "motd" style banner shown on first visit only.
- Add a real mute switch that stores the visitor's music choice.
