# Double-bang content warning
A WARNING!! gate listing content notes (flashing colours, autoplay, mature art), each with a working switch, before you enter the site.

## What it is
A considerate front door. A yellow banner with double exclamation marks says WARNING, then three notes explain what the site contains. Each note has a switch that really changes something: calm mode stops the banner's colour change, sound stays off, and the sample mature artwork stays blurred until you choose otherwise. "Let me in" confirms your settings.

## Seen on
[mimikitty49.neocities.org](https://mimikitty49.neocities.org/): a double-exclamation WARNING heading with content notes about flashing colours, autoplay and mature art. Ours is an original rebuild of the idea, with working switches and our own wording.

## Anatomy
- `.ik-double-bang-content-warning` - root `section`, holds tokens and the `data-ik-calm` and `data-ik-blurred` state
- `__title` and `__bang` - the banner and its two bangs
- `__notes`, `__note`, `__tag`, `__text`, `__switch` - each note with its tag, explanation and checkbox
- `__preview` - a blurred sample picture
- `__enter`, `__leave`, `__status` - the buttons and a confirmation line

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-ink` | panel and ink colours |
| `--ik-warn-a`, `--ik-warn-b` | the two banner colours |
| `--ik-tag-bg`, `--ik-tag-color` | tags |
| `--ik-btn-bg`, `--ik-btn-color` | enter button |
| `--ik-flash-time` | banner cycle (keep 1s or more per colour change) |
| `--ik-font` | body font |

Slots: the notes and what each switch controls.

## Behaviour
The banner alternates two colours once a second. Switching calm mode on, or a system reduced-motion setting, stops it. The three choices are saved in `localStorage` under `ik:double-bang-content-warning`. The component only sets attributes and reports choices; your site decides what "sound off" or "blurred" means.

## Accessibility
Checkboxes and buttons are native with visible focus. The change rate is under one per second, well under three. A status region confirms the result.

## Remix ideas
- A gothic version with red-on-black lettering and a skull divider.
- A kawaii version with a pastel "heads up!" cloud and heart switches.
- A softer full-page interstitial with a "remember my choice" checkbox.
