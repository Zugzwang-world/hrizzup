# Keyboard shortcut navigation
Press a letter to switch pages: chunky 3D keycaps that sink when pressed, a help toggle on the question mark and a screen showing the page.

## What it is
Single-key navigation with its instructions always on screen. Each section has a keycap legend (H, B, G, L, A, C); pressing the key, or clicking the keycap, swaps the page on the screen. The `?` key hides or shows the labels.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-keyboard-shortcut-nav` - root; the `--quiet` modifier hides the legend labels
- `__top`, `__title`, `__tip`, `__kbd` - heading and hint line
- `__keys` and `__key` - one button per shortcut (holding a `kbd` and a `span` label); `data-ik-key` is the letter, `data-ik-target` the panel name
- `__screen` and `__panel` - the content area; each panel has `data-ik-panel`
- `__toast` - a tiny confirmation that appears for a moment

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text` | cabinet colours |
| `--ik-panel`, `--ik-panel-text` | screen |
| `--ik-key-top`, `--ik-key-side`, `--ik-key-text` | keycaps |
| `--ik-accent` | highlight |
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-press-time` | press animation |

Slots: add a key button plus a matching panel to add a page. For real navigation, give each key an `href` target and set `location` in the script instead of swapping panels.

## Behaviour
A listener on the document reacts to plain letter keys. It ignores key presses with Ctrl, Meta or Alt, key repeat, and anything typed in a form field or an editable area, so it never fights with typing. The active key is pressed down (`aria-pressed`), the matching panel is shown and a short toast confirms it. `?` toggles the legend. Nothing is stored. Reduced motion removes the key travel animation.

## Accessibility
Single-letter shortcuts can clash with assistive technology, so every shortcut is also a normal button, and the keys are announced with `aria-keyshortcuts`. If you use this on a real site, provide a way to turn the shortcuts off.

## Remix ideas
- A vim-style site where `j`/`k` scroll sections and a status line at the bottom shows the mode.
- A typewriter with round metal keys that clack, in cream and black.
- A pixel arcade cabinet where the letters are joystick buttons and the screen has scanlines.
