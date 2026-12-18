# Fetch card spec readout
A system-info card in a terminal window, with a logo, key and value lines and a colour-scheme switcher.

## What it is
The "here's my setup" block: a command is typed, and out comes a small logo beside machine, operating system, desktop, theme, icons, terminal, browser and editor. A button cycles three colour schemes, and a row of swatches shows the palette.

## Seen on
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/): a neofetch-style list of PC, desktop, window manager, theme, icons, terminal, browser and editor. Ours is an original rebuild of the idea with invented machines, software and logo.

## Anatomy
- `.ik-fetch-card-spec-readout` - root, the window; `data-ik-scheme` picks the scheme
- `__bar`, `__dots`, `__path`, `__swap` - title bar and the scheme button
- `__screen`, `__cmd` - the screen and the prompt line
- `__logo` - inline SVG logo
- `__list` - the description list of specs
- `__swatches` - the palette strip

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and size |
| `--ik-bg`, `--ik-bar`, `--ik-border` | window colours |
| `--ik-text`, `--ik-key`, `--ik-accent` | text roles |
| `--ik-logo-a`, `--ik-logo-b` | logo colours |

Slots: the spec lines are plain `div`s with a `dt` and `dd`. Schemes 1 and 2 are the `data-ik-scheme` rules in the CSS; add more of your own.

## Behaviour
The button advances the scheme and remembers it in `localStorage` under `ik:fetch-card-spec-readout`. No animation.

## Accessibility
Real description list, labelled logo, native button with visible focus.

## Remix ideas
- A pastel kawaii version with a heart logo and pink swatches.
- A Game Boy green four-colour palette.
- An "uses" page with product shots for each line.
