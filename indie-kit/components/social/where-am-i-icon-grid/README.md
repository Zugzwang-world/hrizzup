# Where am I icon grid
Six small icon buttons in a three-by-two grid under a WHERE AM I heading, set into a handheld gadget with a one-line screen.

## What it is
A contact-links block that points visitors to the rest of your online life: mail, chat, videos, music, shop and feed. Each button is a chunky pixel-icon tile; hovering or focusing one prints a line about it on the gadget's LCD, and clicking runs a short "warping" bar (in the demo, where the links go nowhere).

## Seen on
Inspired by the "where am I" grid of small icon buttons on [ghostingpen.net](https://ghostingpen.net/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-where-am-i-icon-grid` - root and tokens
- `__title` - the heading
- `__grid` - the three-by-two list; each `__btn` is a link holding an inline pixel SVG and a `__label`
- `__lcd` - the screen, with `__lcdtext` and the progress `__bar`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-case-light`, `--ik-case`, `--ik-case-dark` | the gadget body and its bevel |
| `--ik-tile`, `--ik-tile-ink` | button background and icon colour |
| `--ik-lcd`, `--ik-lcd-ink` | screen colours |
| `--ik-title` | heading colour |
| `--ik-size` | button size |

Slots: each button's label, icon (inline SVG on an 8x8 grid using `currentColor`), `href` and `data-ik-say` line.

## Behaviour
Hover or focus writes the button's `data-ik-say` into the screen. Click is intercepted in the demo to show a stepped progress bar then a closed message; remove the `click` handler on a real site so the links work. Nothing is stored. Reduced motion shows the bar full at once.

## Accessibility
Buttons are real links with visible text labels; the icons are decorative. The screen is a polite live region. Focus rings are thick and high contrast.

## Remix ideas
- Pastel sticker sheet with round buttons and a heart for the screen.
- Neon synthwave dock with glowing outlines and a scrolling screen line.
- Wooden signpost version where each tile is an arrow pointing a different way.
