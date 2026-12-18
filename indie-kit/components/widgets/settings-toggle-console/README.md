# Settings toggle console
A sci-fi preferences console of option toggles for quality, size, palette, backdrop, widescreen and controls, with a live preview.

## What it is
A settings panel styled as a ship's terminal. Each preference is a segmented toggle (or a slider for backdrop intensity) and the preview screen beside it changes at once, so visitors see what they chose. Choices are remembered.

## Seen on
- [neocities.corru.observer](https://neocities.corru.observer/): visual preferences offered as small option toggles (quality, interface size, palette, backdrop intensity, widescreen, controls). Ours is an original rebuild of the idea, with our own code and art.

## Anatomy
- `.ik-settings-toggle-console` - root; the `data-ik-*` attributes hold the current choices
- `__bar`, `__title`, `__reset` - header strip and the reset button
- `__panel`, `__group`, `__row`, `__name` - the form, its two groups and each preference row
- `__opt` - one option (a hidden radio plus a styled label)
- `__range`, `__out` - the backdrop slider and its number
- `__preview`, `__screen`, `__grid`, `__radar`, `__readout`, `__summary` - the live preview

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | console font |
| `--ik-bg`, `--ik-surface`, `--ik-line` | backgrounds and borders |
| `--ik-text` | main text |
| `--ik-accent`, `--ik-accent-ink` | highlight and the text on it |
| `--ik-scale` | interface size (0.88 to 1.2) |
| `--ik-grid-alpha` | backdrop grid strength (0 to 0.4) |

Slots: option names and values, the readout lines, and the starting choices as `data-ik-quality`, `-size`, `-palette`, `-backdrop`, `-wide`, `-hints`, `-hold`.

## Behaviour
Changing any input writes the choice to a `data-ik-*` attribute on the root; the CSS does the rest. The set is saved in `localStorage` under `ik:settings-toggle-console`, and Reset restores the attributes' starting values. Quality "low" stops the radar sweep; reduced motion does the same.

## Accessibility
Each row is a labelled radio group; the real inputs stay focusable and show a focus ring on the styled label. The preview is a polite live region. Contrast is above 4.5:1.

## Remix ideas
- A pastel "bedroom" panel with sticker toggles and a lavender palette.
- A beige OS control panel with bevelled radio buttons.
- Wire the same attributes to the whole page so the palette and size apply to the site itself.
