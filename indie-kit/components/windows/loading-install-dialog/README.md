# Install progress dialog
A fake setup wizard: licence step, a block progress bar that stalls and jokes, a finished step and a cancel confirmation.

## What it is
A gentle joke dressed as software: tick the licence box, press Install, and watch a segmented bar fill while file names scroll by, the time estimate wobbles and the occasional stall happens. It ends on an "All done" step. Cancel asks for confirmation. Use it as a loading screen, an easter egg, or the gate before an intro.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [unicodeangel.neocities.org](https://unicodeangel.neocities.org/) - Loader spinner image at top and dotted loader GIF as divider.

## Anatomy
- `.ik-loading-install-dialog` - root and tokens
- `__titlebar` - title
- `__banner`, `__sun`, `__banner-text` - the left banner art
- `__main` with `__step` sections (`data-ik-step`: licence, progress, done, cancelled)
- `__licence`, `__accept` - step one
- `__file`, `__track`, `__blocks`, `__readout`, `__pct`, `__eta`, `__tip` - the progress step
- `__buttons`, `__btn`, `__msg` - action buttons and message line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-face`, `--ik-light`, `--ik-dark` | dialog and bevels |
| `--ik-title-a`, `--ik-title-b`, `--ik-title-text` | title bar |
| `--ik-banner-a`, `--ik-banner-b` | banner gradient |
| `--ik-block` | progress blocks |
| `--ik-text` | text colour |

Slots: product name, licence paragraphs, the `FILES` and `TIPS` arrays in `script.js`, `data-ik-speed` (higher is faster) and `data-ik-autostart="true"` to begin installing on load.

## Behaviour
A timer advances the bar in irregular steps, pauses while the tab is hidden, sometimes stalls, and shows the matching file name. At 100% it moves to the done step. Cancel asks twice while installing. "Install again" or "Try again" restart the demo. Nothing is stored. Reduced motion removes the shimmer and doubles the speed.

## Accessibility
The bar has `role="progressbar"` with a live `aria-valuenow`; all controls are native; messages are announced politely; Escape asks to cancel while installing; focus rings are visible.

## Remix ideas
- A cosy "loading the garden" wizard with a seedling growing as the bar fills.
- A spooky "installing curse" dialog in black and green with a skull banner.
- A site intro that auto-starts and links to the homepage when it finishes.
