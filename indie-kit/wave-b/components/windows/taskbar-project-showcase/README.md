# Taskbar project showcase window

## What it is

A retro program window that shows off a home-made project: a short intro, a tiny desktop
with a taskbar mock, a working app switcher and a feature list. Good for a portfolio
section on a personal site dressed as an old desktop.

## Anatomy

- `__titlebar`: program name and fake window controls.
- `__intro`: a short paragraph about the project.
- `__desk`: mini desktop holding a demo `__window` and a `__bar` taskbar with a start
  button, one `__task` per app and a `__clock`.
- `__switcher`: one `__app` button per task plus a `__next` button.
- `__features`: the feature list.

## Customise

Change the tokens on `.ik-taskbar-project-showcase`: `--ik-font`, `--ik-face`,
`--ik-light`, `--ik-dark`, `--ik-text`, `--ik-title-bg`, `--ik-title-color`,
`--ik-desk-bg`, `--ik-accent`, `--ik-pop-time`. Each `__app` button matches the `__task`
in the same position; put the demo window's text for that app in the task's `data-ik-text`.

## Behaviour

Clicking an app button (or "Next app") marks it pressed, sinks the matching taskbar
button, and swaps the demo window's title and text with a small pop. Buttons are real,
keyboard operable and show focus; the demo window is a polite live region. Under reduced
motion the pop is skipped.

## Accessibility

Real buttons with `aria-pressed`, a visible dotted focus ring, a polite live region on the
demo window, and no pop animation under reduced motion. Text meets 4.5:1 contrast.

## Remix ideas

- Turn the switcher into a row of icons with captions.
- Add a screenshot strip of other projects as extra tasks.
- Restyle the tokens for a dark, glossy y2k skin.

## Seen on

- [crystalsweb.neocities.org](https://crystalsweb.neocities.org) (after the bio): a window
  spotlighting a self-made taskbar with a demo, a feature list and a pretend app
  switcher. Ours is an original rebuild of the idea, with our own code, art and text.
