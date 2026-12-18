# Loader dialog panel stack
A Y2K system-loader home page with stacked panels you can dismiss.

## What it is
A bevelled grey-and-blue page: a loader block with a spinner and progress bar, a vertical menu table, then a column of panels (MOOD, BUTTON, UPDATES, GALLERY, STATS), each ending its title bar with an X. A settings strip turns off the moving background and restores closed panels.

## Seen on
[unicodeangel.neocities.org](https://unicodeangel.neocities.org): borrows the loader header, vertical nav table and stack of closable panels. Names, copy and art here are original.

## Anatomy
- `__loader` - spinner, title, progress bar (`loading-install-dialog`)
- `__nav` - vertical menu table with dotted loader divider (`navbar-folder-tabs`)
- `__mood` - mood orb and selector (`status-mood-widget`)
- `__button` - button and copyable code (`link-back-button-code`)
- `__updates` - dated list (`window-win9x`)
- `__gallery` - drawn thumbnails and link (`gallery-page`)
- `__stats` - LED counter and age table (`hit-counter-led`, `site-age-counter`)
- `__settings` - background switch (`site-settings-panel`)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-bg-stripe` | page colour and moving stripes |
| `--ik-surface`, `--ik-text` | panel and text |
| `--ik-accent`, `--ik-accent-2` | blue and cyan accents |
| `--ik-border`, `--ik-light` | bevel edges |
| `--ik-heading-font`, `--ik-body-font` | fonts |
| `--ik-led` | counter digits |

Slots: panel text, moods (`option value="label|colour"`), the `data-ik-created` and `data-ik-updated` dates on the root.

## Behaviour
X closes a panel; RESTORE PANELS brings them back. The background switch, closed panels and visit count are remembered in `localStorage` under `ik:loader-dialog-panel-stack`. Uptime is counted from the created date.

## Accessibility
Controls are real buttons with labels. With reduced motion the background starts off and nothing animates.

## Remix ideas
- Amber terminal palette with a blocky loader bar.
- Pastel "installer wizard" with a mascot in place of the spinner.
- Swap panels for a band's tour dates, merch and set list.
