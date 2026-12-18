# Critter mode link
A blinking, bobbing critter in the corner of a field-notes page flips the whole article into CRITTER MODE and back.
## What it is
A little animated mascot that looks like decoration but is the page's secret switch. Pressing it re-skins the article in pink and replaces key words with "mrrp". The mode is remembered.
## Seen on
- [corru.works](https://corru.works/): an animated critter graphic links to a special critter mode page. Ours is an original rebuild of the idea, with an in-page mode instead of a separate page.
## Anatomy
- `.ik-critter-mode-link` - root, `data-ik-mode` is `off` or `on`
- `__head` (`__kicker`, `__title`), `__body`, `__log` - the article
- `__critter` - the toggle button holding an inline SVG (`__antennae`, `__body-shape`, `__eyes`)
- `__caption` - the hint line
- Elements with `data-ik-normal` and `data-ik-critter` swap text between the modes
## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text`, `--ik-muted` | surface and text |
| `--ik-accent` | kicker and focus ring |
| `--ik-critter` | critter colour |
| `--ik-border` | frame |
| `--ik-font`, `--ik-head-font` | fonts |
| `--ik-flip-time` | colour fade (0.2s to 1s) |

Critter-mode token values live on `.ik-critter-mode-link[data-ik-mode="on"]`.
## Behaviour
Click toggles the mode, swaps the text pairs, updates `aria-pressed` and stores `on` or `off` in `localStorage` under `ik:critter-mode-link`. Reduced motion removes bobbing, blinking, waving and the fade.
## Accessibility
A native button with `aria-pressed`. Both colour schemes keep text above 4.5:1. The caption is a status region.
## Remix ideas
- A moth mascot that switches the page to a night-reading mode.
- A pixel cat that turns every heading into a different language.
- A ghost that fades images to silhouettes.
