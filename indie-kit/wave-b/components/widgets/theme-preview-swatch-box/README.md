# Theme picker with preview box
A list of theme buttons beside a dimmed preview box that lights up in each theme's colours on hover or focus; clicking applies the theme.

## What it is
A small accessibility-options panel. The preview box waits greyed out; point at or tab to a theme and it wakes up in that theme's background, text and accent, with three swatches. Click to apply the theme to the panel. A disabled "make your own" option and a note about slow swaps keep it honest.

## Seen on
- heart143.neocities.org: near the bottom of the entrance page, a theme switcher with a dimmed preview box that shows each theme's colours on hover. Our own code, colours and text.

## Anatomy
- `.ik-theme-preview-swatch-box` - root, holds the tokens
- `__list` and `__opt` - the theme buttons; each carries `data-ik-bg`, `data-ik-text`, `data-ik-accent`
- `__preview` - the dimmed box (`is-lit` while previewing), with `__pname`, `__ptext`, `__chip` and `__dots`
- `__note` - the slow-swap note
- `__status` - announces the chosen theme

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole widget |
| `--ik-bg` | current theme background |
| `--ik-text` | current theme text colour |
| `--ik-accent` | current theme accent |
| `--ik-dim` | opacity of the idle preview |
| `--ik-fade` | how long colour changes take |

## Accessibility
Real buttons with `aria-pressed`; keyboard focus previews like hover; the preview is hidden from screen readers; a status line announces the choice; no transitions with reduced motion.

## Behaviour
Hovering or focusing a theme button sets the preview's colours and brightens it; leaving dims it again. Clicking a button marks it pressed, applies its colours to the whole panel and announces the choice.

## Remix ideas
- Save the chosen theme in `localStorage` and apply it on the next visit.
- Apply the colours to `document.documentElement` to theme a whole page.
- Add a tiled background swatch to the preview for pattern-heavy themes.
