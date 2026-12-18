# Terminal fullscreen
The whole page as a green-phosphor terminal session where typed commands are the navigation.

## What it is
A full-viewport CRT shell: title bar, scrolling output log, a row of command buttons and a real prompt. Typing `about`, `projects`, `blog`, `links` or `contact` (or pressing the matching button) prints that section into the log. Unknown commands get a polite error; `sudo` gets a joke.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-terminal-fullscreen` - root; scanlines and vignette are its `::before`
- `__bar` - top status strip
- `__screen` - the scrolling log (`role="log"`); opens with `__boot` (start-up lines) and `__fetch`, a system card holding the ASCII machine `__art`, the `__logo`, a `__facts` list and a `__swatch` of the palette, then `__line`s
- `__nav` - command buttons (`data-ik-run`)
- `__form`, `__label`, `__ps1`, `__input` - the prompt
- `<template data-ik-cmd="name">` - the output of each command

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | terminal font |
| `--ik-bg` | screen colour |
| `--ik-fg`, `--ik-dim`, `--ik-bold` | normal, muted and bright text |
| `--ik-bar-bg`, `--ik-bar-fg` | status bar colours |
| `--ik-glow` | text glow (`none` for flat text) |
| `--ik-cursor-rate` | speed of the faint screen flicker |

Slots: the boot lines, the ASCII art and the facts in the system card, each `<template data-ik-cmd>` block, the buttons that run them, prompt text, the logo.

## Behaviour
A button types its command into the prompt letter by letter, then runs it. Submitting the form runs whatever was typed. `clear` empties the log. Nothing is stored. With reduced motion, commands run instantly and the flicker is off.

## Accessibility
The log is a polite live region and focusable for keyboard scrolling. Buttons give a mouse-free way to navigate; the input has a label. Contrast of bright green on near-black is above 9:1. The flicker is a subtle 6% brightness change.

## Remix ideas
- Amber monochrome monitor with a chunkier font.
- A 1980s home-computer BASIC prompt with a `RUN` menu.
- A mail-reader-style two-pane terminal for a blog.
