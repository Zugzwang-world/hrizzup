# Caution tape joke portal
A loud, ironic home page: a warning-covered splash, then a widget-packed home.

## What it is
A long single column. It opens with scrolling caution tape, a silly warning list and a big ENTER link, then continues into the real home page with a sound notice, grouped navigation, a mood widget, updates, a button wall and a copy-this link-back box. A secret popup appears on the Konami code or from a link.

## Seen on
[underwhite.neocities.org](https://underwhite.neocities.org): borrows the joke-warning entrance and the grouped, widget-heavy home. Original names, copy and art.

## Anatomy
- `__splash` - welcome, tape, warnings, enter link (`splash-enter-page`, `under-construction-banner`)
- `__bgm` - sound-blocked notice and opt-in fireplace (`bgm-toggle-corner`)
- `__nav` - link groups (`sidebar-link-boxes`)
- `__status` - mood face and "right now" (`status-mood-widget`)
- `__updates` - dated list and secret link (`konami-code-secret`)
- `__buttons` - small badge row (`buttons-88x31-set`)
- `__linkback` - copyable snippet (`link-back-button-code`)
- `__popup` - "Secret Unlocked" dialog (`dialog-error-popup`)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and panels |
| `--ik-text`, `--ik-link` | text and links |
| `--ik-accent`, `--ik-accent-2` | yellow and pink accents |
| `--ik-border` | panel outline |
| `--ik-tape-dark` | tape stripes |
| `--ik-heading-font`, `--ik-body-font` | fonts |

Slots: the warning list, tape wording, nav groups, moods (`data-ik-set="name|face|activity"`).

## Behaviour
Mood buttons change the face and activity. The code up up down down left right left right B A, or the link, opens the popup; Escape or X closes it. "play sound" starts synthesized crackles only when clicked. Nothing is stored.

## Accessibility
Real links and buttons, labelled popup with focus moved in and back, sound opt-in. Reduced motion stops tape and pulsing.

## Remix ideas
- Haunted-lab version with green tape and "specimen" wording.
- Bakery-safety version: pink and white tape, warnings about too many cupcakes.
- Quiet zine version: no tape, keep the warning list as a typed disclaimer.
