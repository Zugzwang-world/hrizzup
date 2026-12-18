# Gothic village button-grid hub
A cosy gothic single-column home page built around a grid of village-named nav buttons.

## What it is
A starter home page for a pet-and-widget-filled personal site: crest, banner, eleven nav buttons, festival banners, a menagerie you can feed, moon phase, mood, shoutbox, cursor cat and a tip jar.

## Seen on
[wygolvillage.neocities.org](https://wygolvillage.neocities.org): borrows the structure and mood (a column of themed nav buttons, seasonal buttons and a pet farm). All art and text are our own.

## Anatomy
- `__logo` - title and crest (corresponds to the site header)
- `__banner` - painted scene
- `__divider` - gothic divider (`divider-gothic-set`)
- `__nav` - eleven village buttons, three per row (`icon-button-nav`)
- `__seasonal` - festival buttons (`seasonal-event-buttons`)
- `__notice` - update notice (`changelog-update-log`)
- `__pets` - feedable menagerie (`virtual-pet`)
- `__moon` - moon phase from today's date (`moon-phase`)
- `__mood` - mood picker (`status-mood-widget`)
- `__chat` - shoutbox saved locally (`chatbox-shoutbox`)
- `__neko` - cursor cat toggle (`cursor-pet-follower`)
- `__support` - tip jar and RSS (`tip-jar-support`)
- `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and box colours |
| `--ik-text`, `--ik-accent`, `--ik-accent2`, `--ik-border` | text, accents, borders |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-bat-time` | moon glow speed |

Slots: village names, pet names and emoji, notice text, footer.

## Behaviour
Feeding a pet hops it and shows a message. The moon phase is calculated from the date. The shoutbox keeps its last 12 lines in `localStorage` (`ik:gothic-village-button-grid-hub`). The cat follows the pointer only when ticked.

## Accessibility
Native controls, live status text, visible focus, one column at 320px. Reduced motion removes the glow and hop.

## Remix ideas
- A sunny seaside hamlet with shell buttons.
- A sci-fi space station with module buttons.
- A cottagecore garden with seed-packet nav.
