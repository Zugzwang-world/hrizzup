# Desktop icon with file-path tooltip
A retro desktop-style game icon in a footer; hovering or focusing it shows a yellow tooltip with a pretend file path.

## What it is
A small joke that sells a game page: the download link looks like a desktop shortcut, and its tooltip lists an invented type, location and size, like an old operating system would.

## Seen on
[blackmagegaming.com](https://blackmagegaming.com/): a desktop-style game icon in the footer with a fake file-path tooltip. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-desktop-icon-path-tooltip` - root and tokens
- `__icon` - the link, with `__art` and `__name`
- `__tip` - the tooltip, with `__tip-name` and `__tip-row`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-label`, `--ik-label-select` | icon label and selection |
| `--ik-tip-bg`, `--ik-tip-ink`, `--ik-tip-border` | tooltip |
| `--ik-icon-size` | icon size |
| `--ik-delay` | tooltip delay |

Slots: icon art, label, tooltip rows, link target.

## Behaviour
No script. The tooltip appears after a short delay on hover or focus and hides when either ends. Reduced motion removes the delay and fade.

## Accessibility
Real link, `aria-describedby` to a `role="tooltip"`, focus selection style, high-contrast tooltip text. The info is also present in the DOM for screen readers.

## Remix ideas
- A pastel "sticker on a lunchbox" version.
- A green-screen terminal icon with a path in monospace.
- An app-store tile whose tooltip lists version and size.
