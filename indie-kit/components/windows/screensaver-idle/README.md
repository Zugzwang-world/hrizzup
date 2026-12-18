# Idle screensaver
A little monitor that falls asleep into a bouncing logo, starfield or bubble drift after idle seconds, with a settings panel to pick one.

## What it is
A beige monitor showing a tiny desktop and a Screen Saver panel beside it. Leave the pointer alone for a few seconds (or press Preview) and the screen goes to a canvas animation: a colour-changing logo that bounces off the edges (corner hits are counted), a starfield flying past, or drifting bubbles. Move the pointer over the monitor or press a key to wake it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-screensaver-idle` - root, modes and tokens (`data-ik-mode`, `data-ik-idle`)
- `__monitor`, `__screen`, `__chin`, `__led`, `__brand` - the monitor
- `__desktop`, `__window`, `__icon` - what you see awake
- `__canvas`, `__wake` - the saver and its hint
- `__panel`, `__group`, `__wait`, `__select`, `__count`, `__hits`, `__btn` - the settings panel

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-case`, `--ik-case-dark` | monitor body |
| `--ik-screen-bg` | asleep screen colour |
| `--ik-desktop` | awake desktop colour |
| `--ik-panel`, `--ik-light`, `--ik-dark` | settings panel |
| `--ik-text`, `--ik-led` | text and power light |

Slots: `data-ik-mode` (`logo`, `stars`, `bubbles`), `data-ik-idle` in seconds, `data-ik-start-asleep="false"` to start awake, the logo word in `drawLogo()` and the desktop markup.

## Behaviour
A half-second timer counts idle time (reset by movement or keys inside the component) and starts the saver when it runs out. The saver draws on a canvas with `requestAnimationFrame` and stops when woken or when the tab is hidden. Nothing is stored. With reduced motion the saver draws one still frame and does not animate.

## Accessibility
The screen is focusable and any key wakes it; settings are real radios and a select; Preview starts the saver without waiting; the countdown text is not a live region so it does not chatter; motion is replaced by a still frame for reduced-motion visitors.

## Remix ideas
- A flying-toasters-style parade of your own tiny pixel sprites.
- A "pipes" line-drawing saver in neon on black.
- A site-wide idle mode that fades the page into a slow clock after one minute.

While asleep the saver canvas runs at 80% opacity, so the desktop shows through faintly like a phosphor afterimage.
