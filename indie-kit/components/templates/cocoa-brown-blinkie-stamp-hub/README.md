# Cocoa blinkie stamp hub
A cosy, crammed single-column hub in chocolate browns with blinkies, grouped room links, stamps, fanlistings and an indie button wall.

## What it is
A starter template for the "sprawling scene hub": identity blinkies under the title, a block of grouped navigation boxes, green patterned dividers between every section, a few small widgets sewn on with ribbons, a changelog headed by a row of stamps, and walls of tiny buttons at the bottom.

## Seen on
- [scenemime.neocities.org](https://scenemime.neocities.org): borrows the structure and mood only: one warm brown column, blinkies below the title, grouped nav lists, patterned green dividers, a ring, a tracks widget, a status widget, stamps above dated updates, fanlistings and an indie button wall. Every name, word and drawing here is our own.

## Anatomy
- `.ik-cocoa-brown-blinkie-stamp-hub__header` with `__blinkies` / `__blinkie` - `blinkies-150x20-set`
- `.ik-cocoa-brown-blinkie-stamp-hub__nav` with `__navbox` - `sidebar-link-boxes` (the arrow `__home-arrow` marks home)
- `.ik-cocoa-brown-blinkie-stamp-hub__divider` (used between sections) - `divider-pixel-set`
- `.ik-cocoa-brown-blinkie-stamp-hub__welcome` - plain welcome text
- `.ik-cocoa-brown-blinkie-stamp-hub__ring` - `webring-nav-bar`
- `.ik-cocoa-brown-blinkie-stamp-hub__tracks` - `recent-tracks-list` (with a sewn `__ribbon`)
- `.ik-cocoa-brown-blinkie-stamp-hub__status` - `status-mood-widget`
- `.ik-cocoa-brown-blinkie-stamp-hub__updates` with `__stamps` and `__log` - `changelog-update-log`
- `.ik-cocoa-brown-blinkie-stamp-hub__clique` with `__tiles` - `cliques-fanlistings`
- `.ik-cocoa-brown-blinkie-stamp-hub__wallbox` with `__wall` / `__btn` - `button-wall-88x31`
- `.ik-cocoa-brown-blinkie-stamp-hub__footer` with `__guestbook` - `guestbook-classic`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page colour inside the frame |
| `--ik-panel`, `--ik-panel-deep` | box and inset colours |
| `--ik-text`, `--ik-link`, `--ik-accent` | text, links and headings |
| `--ik-green`, `--ik-green-dark` | the divider pattern |
| `--ik-border` | frame and bevel colour |
| `--ik-heading-font`, `--ik-body-font` | font stacks |

Slots: title and subtitle, blinkie texts, nav groups, welcome text, tracks, status text, stamps, update entries, fanlisting names, wall button labels.

## Behaviour
The skip button cycles the "now playing" line through a short invented list. The status form shows what you type in the speech bubble and remembers it in `localStorage` under `ik:cocoa-brown-blinkie-stamp-hub:status`. Blinkies shimmer gently, the home arrow nudges and the live dot pulses, all slower than three times a second; reduced motion turns them off.

## Accessibility
Real lists, links, buttons and a labelled input; the current page is marked with `aria-current`; the now-playing and status lines are live regions. Cream on cocoa and dark text on light tiles keep 4.5:1 contrast.

## Remix ideas
- Swap the cocoa for blackberry purples and the green dividers for starry strips.
- Turn the tracks widget into a "currently reading" shelf with book spines.
- Make the stamps a collectable row that fills in as visitors explore sections.
