# Animated icon sidebar list
Vertical sidebar menu where every link has a tiny pixel icon that wiggles, flickers or opens on hover.

## What it is
A plum-coloured sidebar of seven links. Each has its own hand-drawn 12x12 pixel icon in inline SVG: a candle flame that flickers, a chest whose lid lifts, a drawer that pulls out, a speech bubble with typing dots.

## Seen on
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/): a vertical list of links with small animated icons beside each.

Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-animated-icon-sidebar-list` - root nav with the tokens
- `__title` - small heading
- `__list` - the `ul`
- `__link` - each link; `aria-current="page"` marks the current one
- `__icon` (+ `--about`, `--blog`, `--shrines`, `--stuff`, `--sources`, `--archive`, `--guestbook`) - the SVG icon
- `__text` - the label
- `__foot` - closing line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | menu font |
| `--ik-bg`, `--ik-border` | sidebar face and border |
| `--ik-text`, `--ik-icon` | label and icon colours |
| `--ik-hover-bg` | hover and inner frame |
| `--ik-active-bg`, `--ik-active-text` | current page |
| `--ik-accent` | title, hover outline, flame |
| `--ik-wiggle-time` | icon loop length |

Slots: link labels and targets, the title, the footer line, and the SVG icons (draw your own on a 12x12 grid with `currentColor`).

## Behaviour
Hover or keyboard focus starts each icon's loop. The candle and typing dots always idle. Clicking a link (demo only) moves `aria-current` to it. Nothing is stored. With reduced motion all animation and transitions are off.

## Accessibility
A labelled `nav` with real links; icons are hidden from screen readers; the current page is marked with `aria-current` and a ">" before the label, not colour alone. Focus shows a dashed outline.

## Remix ideas
- Swap the SVGs for emoji-sized sprites in a pastel kawaii palette.
- Make it a horizontal row of icon buttons for a header.
- Turn it into a green-phosphor terminal menu with blinking cursor icons.
