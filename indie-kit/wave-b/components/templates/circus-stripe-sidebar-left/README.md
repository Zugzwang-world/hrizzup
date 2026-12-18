# Circus-stripe sidebar home page
A clown performer's big-top home page: striped banner, left column of stripy buttons, welcome, signpost note, update log and guestbook ticket.

## What it is
A complete starter home page for a playful personal site. A red-and-cream tent banner with bunting sits on top, a column of chunky striped buttons runs down the left, and the main area holds a big welcome with a doodled portrait, a note pointing at the buttons, a dated update log that folds away its older entries, a creature-of-the-month card and a ticket-shaped guestbook invitation. All names, text and drawings are invented.

## Seen on
- [clownfred.zone](https://clownfred.zone): the left-hand button column, big welcome, jokey intro, "use the buttons on the left" note and long dated update log. Ours is an original rebuild of that structure and mood.

## Anatomy
Root `.ik-circus-stripe-sidebar-left` (CSS grid: banner, nav + main, footer). Sections in order:
1. `__banner` (with `__bunting`, `__sitename`, `__tagline`): page header.
2. `__nav` (`__nav-list`, `__nav-btn`, `__honk`): kit pattern `icon-button-nav`.
3. `__welcome` (`__title`, `__intro`, `__face`): kit pattern `about-me-card`.
4. `__signpost`: kit pattern `notice-warning-boxes`.
5. `__updates` (`__log`, `__more`): kit pattern `changelog-update-log`.
6. `__creature` (`__creature-card`, `__critter`): a featured-creature card, after the source's creature pages.
7. `__ticket` (`__ticket-btn`): guestbook call to action.
8. `__footer` (`__count`): small print with a static visitor count.

## Customise
| Token | Controls |
|---|---|
| `--ik-red`, `--ik-cream` | tent stripes, headings, boxes |
| `--ik-ink` | outlines, hard shadows, text |
| `--ik-mustard` | bunting, signpost, highlights |
| `--ik-teal` | alternate buttons and section headings |
| `--ik-accent-2` | focus ring and clown hair |
| `--ik-stripe-w` | banner stripe width |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-hand` | the three font stacks |
| `--ik-radius` | box corner rounding |
| `--ik-speed` | hover transition speed |

Slots: site name and tagline, nav buttons, welcome heading, portrait SVG and intro, signpost text, update entries (`data-ik-visible` sets how many show before "show older"), creature card, guestbook text and link, footer line and count.

## Behaviour
The script hides update entries beyond `data-ik-visible` and toggles them with the "show older updates" button. "Honk the horn" synthesises a short falling horn note with WebAudio, only when clicked, and squashes the button. Nothing is stored.

## Accessibility
All controls are real links and buttons with a dashed focus ring; the current page uses `aria-current`; the toggle reports `aria-expanded`; the drawings carry `role="img"` labels. With reduced motion the hover tilt and squash are off. Below 640px the nav moves above the content and the page becomes one column.

## Remix ideas
- "Make it a spooky-season version: purple and pumpkin stripes, bats in the bunting, a ghost in the portrait."
- "Turn the nav buttons into ticket stubs and the banner into a marquee sign with light bulbs."
- "Swap the circus for a puppet theatre: velvet curtain banner, gold-trim buttons, the update log as a playbill."
