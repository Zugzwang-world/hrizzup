# Text size panel
A reading-comfort toolbar: bigger and smaller text, three contrast modes, roomier lines and a plain-font switch, all remembered.

## What it is
A strip of buttons above a sample newspaper article. The visitor can grow or shrink the text over six steps, switch between paper, high contrast and night, loosen the line spacing and swap to a plain sans typeface. "A" resets everything.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-text-size-panel` - root; its `data-ik-size`, `data-ik-contrast`, `data-ik-spacing` and `data-ik-face` hold the current settings
- `__bar` and `__grp` - toolbar and its button groups; `__btn` - each button
- `__readout` - polite status text
- `__paper` - the content that gets resized (`__kicker`, `__headline`, `__byline`)

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | background and text |
| `--ik-rule` | borders and rules |
| `--ik-panel`, `--ik-btn` | toolbar and button faces |
| `--ik-accent` | byline and focus colour |
| `--ik-serif`, `--ik-sans` | the two font stacks |
| `--ik-size`, `--ik-leading` | text size and line height (set by the script through the data attributes) |

Slots: the article, and the starting values on the root.

## Behaviour
Buttons change the data attributes; the CSS does the rest. The settings are saved in `localStorage` under `ik:text-size-panel` and restored on load. Nothing animates.

## Accessibility
Every control is a real button with a text label or `aria-label`; toggles use `aria-pressed`; a polite status line announces the change. The high-contrast mode is pure black on white (or blue on white for emphasis). Text can reach 28px without breaking the layout.

## Remix ideas
- Apply the same data attributes to `body` so the whole site follows the panel.
- A sepia mode and a dyslexia-friendly mode with wide letter spacing.
- A floating round "Aa" button that opens the panel in a corner.
