# Bare logo-gate splash page
Plain browser-default entrance page where a hand-drawn logo is the only way in, with a welcome heading, small print and a best-viewed note.

## What it is
A complete front door for a personal site that wears almost no styling on purpose: serif text, a warm white page and a single drawing. The logo is the ENTER button. Under it sit a big welcome, a small "read this first" heading, a line telling you to press the logo, and two bullets: a grown-ups-only advisory and a best-viewed note. The demo site is Static Kettle, an invented night-owl blog whose logo is a kettle with a computer screen for a face. Press it and the screen wakes up, steam rises and you are let in.

## Seen on
- [compulsivecomputer.net](https://compulsivecomputer.net): borrowed the structure and mood of an unstyled entrance page whose logo is the only way in, followed by a welcome, a disclaimer heading, a click-the-logo line and a two-bullet advisory list. All words, names and art here are our own.

## Anatomy
Sections in page order, each with the kit pattern it stands for:

1. `.ik-bare-logo-gate-splash__tagline`: one-line boast that doubles as the tab title (`tagline-page-title`).
2. `.ik-bare-logo-gate-splash__logo`: the clickable logo, an inline SVG (`__art`, `__outline`, `__handle`, `__bezel`, `__screen`, `__scan`, `__face--off`, `__face--on`, `__slot`, `__led`, `__steam`, `__word`) (`splash-enter-page`).
3. `.ik-bare-logo-gate-splash__welcome`: the big welcome heading (`welcome-heading`).
4. `.ik-bare-logo-gate-splash__notice`: the small print heading, styled small like an old h3 (`notice-warning-boxes`).
5. `.ik-bare-logo-gate-splash__instruction`: the press-the-logo line (`enter-instruction`).
6. `.ik-bare-logo-gate-splash__rules`: the list, holding `__advisory` (`notice-warning-boxes`) and `__viewing` (`badge-best-viewed`).
7. `.ik-bare-logo-gate-splash__entered`: the inside panel shown once you switch it on, with `__entered-title`, `__entered-text`, `__count` and the `__off` button (`splash-enter-page`).

The root `.ik-bare-logo-gate-splash` is the whole page shell; the modifier `.ik-bare-logo-gate-splash--on` marks the switched-on state.

## Customise
| Token | What it changes |
|---|---|
| `--ik-paper` | page background |
| `--ik-ink` | body text and wordmark colour |
| `--ik-muted` | tagline and steam colour |
| `--ik-link` | focus ring colour on the logo and button |
| `--ik-alert` | advisory emphasis, counter and power light colour |
| `--ik-rule` | double underline and inside-panel border |
| `--ik-case` | logo body and button face colour |
| `--ik-case-line` | logo outline, handle and slot colour |
| `--ik-screen-off` | logo screen colour while off |
| `--ik-glow` | logo screen colour when switched on |
| `--ik-font` | main serif font |
| `--ik-mono` | monospace font for the tagline, logo and inside panel |
| `--ik-boot-time` | how long the switch-on looks; match it to `data-ik-boot-ms` |

Content slots: the tagline, the logo drawing and its link (`href`), the welcome heading, the notice heading, the instruction line, the advisory bullet, the best-viewed bullet, the inside panel text, and the boot delay in milliseconds (`data-ik-boot-ms` on the root, default 900).

## Behaviour
Pressing the logo adds `--on` to the root: the screen lights up, the sleepy face turns happy, the power light goes red and steam drifts up. After the boot delay the script either follows the logo's link (set `href` to your inner page) or, while the link is `#`, opens the inside panel and moves focus to it. The panel's button switches the kettle off and returns focus to the logo. The number of switch-ons is kept in `localStorage` under `ik:bare-logo-gate-splash:count` (inside try/catch; if storage is blocked it counts for the visit only). With reduced motion there is no delay, no hover tilt and no steam movement; the steam just shows.

## Accessibility
The logo is a real link with a spoken label ("switch it on and enter the site"), and the drawing itself is hidden from screen readers. Focus is always visible (a dotted ring). The inside panel is a labelled section that receives focus when it opens. Headings run h1 then h2, and every text colour passes 4.5:1 on the page.

## Remix ideas
- "Make it a haunted VHS player instead of a kettle: black page, white monospace text, and the tape slot spits out a ticket when pressed."
- "Turn it into a cottagecore garden gate: cream paper, a hand-drawn wooden gate as the logo that swings open, and the small print as a seed-packet label."
- "Do a 2000s club flyer version: neon pink on black, the logo as a glowing speaker that thumps once, and the advisory in a hazard-striped box."
