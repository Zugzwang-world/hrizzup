# Ten-second forwarding slip
A "we've moved" page shell that counts down from ten seconds before sending visitors to the new address, styled as a post-office change-of-address slip.

## What it is
A full-page notice for a site that changed hosts. Old address struck through, new address as a link, a short explanation, a giant stamped countdown with one dot per second, and buttons to go now or pause. At zero it forwards to `data-ik-href`.

## Seen on
A moved-hosts message counting down from 10 before redirecting to a new domain, with a link, as seen on [doqmeat.neocities.org](https://doqmeat.neocities.org/). This is an original rebuild of the idea, with our own post-office look and text.

## Anatomy
- `.ik-ten-second-forwarding-slip` - the page shell with airmail border; `data-ik-seconds`, `data-ik-href`
- `__bar`, `__logo`, `__bar-note` - top strip
- `__slip` - the two-column body: `__text` (`__kicker`, `__title`, `__old`, `__new`, `__link`, `__body`, `__buttons`, `__go`, `__stay`) and `__clock` (`__count`, `__dots`, `__status`)
- `__foot` - fallback note

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and headline fonts |
| `--ik-ink`, `--ik-paper` | text and slip colour |
| `--ik-air-red`, `--ik-air-blue` | airmail border and accents |
| `--ik-stamp` | stamp colour |
| `--ik-dot-on`, `--ik-dot-off` | second dots |

Slots: new address and link, explanation, `data-ik-seconds` (length) and `data-ik-href` (target; `#` keeps the demo from leaving the page).

## Behaviour
A one-second interval counts down and updates the number, dots and a polite status line. The pause button stops and resumes it; "Take me there now" jumps straight to the end. With a real `data-ik-href` the script calls `location.assign` at zero; with `#` it shows a delivered state and a Replay button. With reduced motion the number stops thumping.

## Accessibility
The countdown is a `timer` without live announcements; the status line is polite. The pause button gives users time (WCAG 2.2.1). The link is always available for people who do not want to wait.

## Remix ideas
- A train departure board that counts "boarding in" with flipping digits.
- A dusty moving-box page with a taped label and a handwritten countdown.
- A terminal version: `redirecting in 10... 9...` with a blinking cursor.
