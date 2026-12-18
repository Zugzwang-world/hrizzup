# Moved-house notice
A cardboard moving-box shipping label that says "Redirecting to" and links to the new address, with an optional countdown you can pause.

## What it is
The page you leave behind when a site changes address: almost nothing, just a heading and one link. This version dresses the stub as a taped parcel label and adds a gentle countdown.

## Seen on
- [ribose.neocities.org](https://ribose.neocities.org/): a bare "redirecting to" heading with one link to the new home domain.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-moved-house-notice` - root, `data-ik-seconds` sets the countdown
- `__box` - the cardboard with tape; `__this-way`, `__fragile` - printed marks
- `__label` - the paper label: `__from`, `__heading`, `__to` with `__link`
- `__timer` (`__count`) and `__stop` - the countdown and its pause button
- `__small` - footer line

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-floor` | page colour |
| `--ik-card`, `--ik-card-dark` | cardboard |
| `--ik-tape` | tape strip |
| `--ik-ink`, `--ik-label` | text and label paper |
| `--ik-link`, `--ik-stamp` | link and stamp colours |

Slots: old address, new address (the link), seconds, footer.

## Behaviour
Counts down once per second. At zero it shows a message instead of navigating; a real stub would set `window.location` there (or use a meta refresh in the page head). The pause button stops and restarts the count. Nothing is stored.

## Accessibility
Real link and button, the countdown text is not a live region (it would chatter), so pausing it is offered by a button, visible focus. No visual animation, so reduced motion needs nothing.

## Remix ideas
- A plain white default-browser look: Times, blue underlined link, nothing else.
- A "gone fishing" sign hanging on a door with an arrow to the new place.
- A terminal `301 Moved Permanently` printout.
