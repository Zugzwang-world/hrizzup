# Aero kawaii splash gate
A glassy aqua-and-pink splash page: banner, contacts, a frank before-you-proceed gate, webrings and a take-my-button box.

## What it is
A starter splash page for a site that wants to be upfront about who it is for before anyone enters. All names are invented.

## Seen on
[slushienova.neocities.org](https://slushienova.neocities.org): borrows the stacked, rule-separated column and the frank disclaimer-then-enter flow. Original rebuild.

## Anatomy
1. `__banner` - bubbles and star-decorated title (decorated-unicode-headings)
2. `__contact` - email and social list (contact-links-card)
3. `__gate` - disclaimer list, checkbox, enter link (splash-enter-page)
4. `__rings` - named webrings, one showing null (webring-badge-widget)
5. `__linkback` - 88x31 button with copyable code (link-back-button-code)
6. `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-glass`, `--ik-bg` | column and page tint |
| `--ik-ink` | text |
| `--ik-accent`, `--ik-accent-2` | pink and aqua |
| `--ik-border` | rules |
| `--ik-button-a`, `--ik-button-b` | gloss gradient |
| `--ik-font-head`, `--ik-font-body` | fonts |
| `--ik-float-time` | bubble speed (3s to 9s) |

Slots: the disclaimer lines, links and button code.

## Behaviour
Ticking the checkbox enables Enter, which shows a welcome note (wire it to your real page). Copy puts the button code on the clipboard or selects it. Nothing is stored. Reduced motion stops the bubbles.

## Accessibility
Real links, buttons and a labelled checkbox; status messages are announced; visible focus.

## Remix ideas
- Lavender and silver "night aero" palette.
- Make the gate a pop-up dialog over a full home page.
- Turn the webrings into a row of badge buttons.
