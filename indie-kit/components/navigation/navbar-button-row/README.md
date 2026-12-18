# Navbar button row
A wrapping row of chunky bevelled grey buttons, with the current page shown pressed in.

## What it is
The classic fan-page navigation: one raised button per page on a dark bar. The page you are on sits pressed in with a yellow face and a little arrow. Pure HTML and CSS, no script.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-navbar-button-row` - root `<nav>`, holds the tokens and the dark bar
- `__list` - the `<ul>` that wraps buttons onto new rows on narrow screens
- `__btn` - one link styled as a bevelled button; `aria-current="page"` marks the active one

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | button font |
| `--ik-bar-bg` | the bar behind the buttons |
| `--ik-btn-face`, `--ik-btn-light`, `--ik-btn-dark` | button face and bevel edges |
| `--ik-btn-text` | label colour |
| `--ik-active-face`, `--ik-active-text` | the current page button |
| `--ik-focus` | keyboard focus ring |
| `--ik-gap` | space between buttons |

Slots: the link labels and `href`s; move `aria-current="page"` to the current link.

## Behaviour
No script and no storage. Hover lightens a button, pressing sinks it by swapping the bevel edges. No animation.

## Accessibility
A real `<nav>` with a label and a list of links; the current page is exposed with `aria-current`. Dotted focus ring is visible. Text contrast is well above 4.5:1.

## Remix ideas
- Pastel candy buttons with rounded corners and a heart on the active page for a kawaii shrine.
- Black and green terminal keys with square brackets around labels.
- Wooden sign-post planks in a cottagecore garden page.
