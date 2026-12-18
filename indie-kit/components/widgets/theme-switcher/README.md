# Theme switcher
Four named colour-and-font moods for a page, picked from swatches and remembered on this device.

## What it is
A row of swatch radio buttons above a small sample homepage. Choosing a swatch changes a `data-ik-theme` value on the root, which swaps every design token at once (page, surface, text, accent, border, fonts, banner). The choice is stored locally and restored on the next visit.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [aacil.neocities.org](https://aacil.neocities.org/) - Light, Cream and Dark options.
- [bluemoonfalls.com](https://bluemoonfalls.com/) - Footer dropdown changes both the colour scheme and the header graphics of the whole site.
- [cinni.net](https://cinni.net/) - A change-theme link near the top; a theme page offers skins, desktop icons, layouts and css snippets as a two-column grid of link cards.
- [kiwimeowo.neocities.org](https://kiwimeowo.neocities.org/) - Selector for auto, morning, afternoon, sunset, night themes.
- [localghost.dev](https://localghost.dev/) - Heading 'Choose a theme!' over icon buttons for seven themes (lofi city, garden, minimalist, 2003, vaporwave, 1999 and more) that reskin the whole site.
- [nenrikido.neocities.org](https://nenrikido.neocities.org/) - Five emoji buttons switch the whole theme, with matching theme poll.

## Anatomy
- `.ik-theme-switcher` - root; carries `data-ik-theme` (current) and `data-ik-default`
- `__picker`, `__legend` - the fieldset of choices
- `__opt` (`--peach`, `--grape`, `--moss`, `--ink`) - a labelled radio with a `__swatch` and `__name`
- `__reset` - back to the default
- `__page` and its parts (`__banner`, `__card`, `__h`, `__link`...) - the sample page being themed
- `__status` - polite message of what was chosen

## Customise
| Token | Controls |
|---|---|
| `--ik-page` | page background |
| `--ik-surface` | card background |
| `--ik-text` | text colour |
| `--ik-accent`, `--ik-accent-text` | links, headings and the text on them |
| `--ik-border` | outlines and shadow |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-banner`, `--ik-banner-text` | title banner fill and text |
| `--ik-fade` | colour fade time |

To add a theme: add a `[data-ik-theme="name"]` block with the same tokens and one more `__opt` radio with that value.

## Behaviour
Picking a radio sets `data-ik-theme` and saves the name under `ik:theme-switcher` in `localStorage`. Unknown saved names fall back to the default. "reset" clears the memory. Colours fade over 0.3 seconds, which reduced motion switches off.

## Accessibility
Real radio inputs in a fieldset with a legend, so arrow keys work; the selected swatch is outlined and bold, not just coloured; a polite status line announces the change. Every theme keeps text at 4.5:1 or better.

## Remix ideas
- Add a "high contrast" and a "dyslexia friendly" theme with a rounded font.
- Seasonal themes that pick themselves from the date.
- Swap the sample page for your own whole site by moving the data attribute to `body`.
