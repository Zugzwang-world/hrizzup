# Gemini capsule links with portal switch
A text-file styled link list for small-web capsule pages, with a web portal switch.

## What it is
A terminal-like window that lists capsule addresses the way a Gemini page would, each with a short description. A switch rewrites every address to its web portal twin for visitors without a client.

## Seen on
[solflo.neocities.org](https://solflo.neocities.org/): links to Gemini pages labelled for clients, with a proxy portal as an alternative. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-gemini-capsule-links-portal` - root; `data-ik-mode` is `client` or `portal`
- `__bar`, `__title` - window title bar
- `__heading`, `__note` - heading line and intro
- `__switch`, `__toggle` - the mode checkbox
- `__list`, `__link` (`__addr`, `__desc`) - the links
- `__status` - what mode you are in

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-bg`, `--ik-text` | window colours |
| `--ik-accent`, `--ik-portal` | link colour per mode |
| `--ik-border`, `--ik-bar` | frame and hover colours |

Slots: `data-client` and `data-portal` on each link, descriptions, heading and note.

## Behaviour
Toggling swaps the displayed address of every link and remembers the choice in `localStorage` (`ik:gemini-capsule-links-portal`). Demo links do not navigate. Nothing animates.

## Accessibility
Native checkbox and anchors; mode changes are announced through a live region.

## Remix ideas
- Amber phosphor monitor with scanlines.
- A paper zine look with typewriter type.
- A BBS menu with numbered entries.
