# Retro hamburger drawer
A hamburger Menu button that slides a bevelled grey drawer over a dithered page, dressed as a mid-90s desktop window.

## What it is
The off-canvas drawer menu every phone site uses, rebuilt as an old desktop program: chunky bevelled button, a navy title strip, a checkerboard "dim" over the page, and a drawer that slides in with choppy stepped frames.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [sadgrl.online](https://sadgrl.online/) - Hamburger icon toggling the menu.

## Anatomy
- `.ik-mobile-drawer-retro` - root and token holder; gets `--open` while the drawer is open
- `__titlebar`, `__titletext`, `__winbtns` - decorative window chrome
- `__bar` - header row with `__toggle` (the button, its `__bun` three-bar icon) and `__brand`
- `__viewport` - the clipped area the drawer slides inside
- `__page` - the page content (made inert while open)
- `__scrim` - dithered overlay, click to close
- `__drawer` with `__drawerhead`, `__list`, `__link`, `__foot`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | UI font |
| `--ik-face` | window and button face |
| `--ik-light`, `--ik-shade`, `--ik-edge` | bevel highlight, shadow and outer edge |
| `--ik-title`, `--ik-title-text` | title strip, active item and its text |
| `--ik-page`, `--ik-text` | page paper and text |
| `--ik-slide-time` | slide duration |

Slots: window title, site name, article, drawer heading and links (mark the current one with `aria-current="page"`).

## Behaviour
The button toggles the `--open` class and `aria-expanded`. Opening moves focus to the current link and sets `inert` on the page; Esc, the scrim or choosing a link closes it and returns focus to the button. Links are `href="#"` and are intercepted in the demo; remove the `preventDefault` for real navigation. Nothing is stored. Reduced motion removes the slide and the fade. With `data-ik-open="true"` on the root the drawer starts open without moving focus (the demo uses it so the screenshot shows the drawer); remove it on a real site.

## Accessibility
Real button and links, visible dotted focus ring, `aria-expanded` and `aria-current`. Without JavaScript the drawer stays closed, so give a plain link list as a fallback in a real site.

## Remix ideas
- A mossy cottagecore drawer with a pressed-flower header and rounded wooden tabs.
- Green phosphor terminal drawer sliding in from the right with a blinking prompt.
- A candy kawaii version with a heart bun icon and sticker-style menu items.
