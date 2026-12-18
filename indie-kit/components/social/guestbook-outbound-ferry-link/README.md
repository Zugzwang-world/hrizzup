# Guestbook ferry link
A guestbook that is just one text link out to a hosted service, dressed as a harbour sign, with a ferry-ticket warning before you cross.

## What it is
Many personal sites don't run their own guestbook; they point at a hosted one with a single line of text. This version keeps that honesty: the sign says so, and clicking the link opens a ticket explaining that the visitor is leaving the site, may see ads, and should use the back arrow to return.

## Seen on
Inspired by a guestbook offered as a single outbound text link on [seafare.neocities.org](https://seafare.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-guestbook-outbound-ferry-link` - root and tokens
- `__sea` - decorative inline SVG `__scene`: sky, sun, clouds, gulls, the guestbook `__island` (hut, palm, a SIGN ME board, a pier), the `__boat` ferry (with an inner `__hull-bob`) and `__waves`
- `__sign` - wooden sign with `__title`, `__text`, the `__link` and `__small`
- `__ticket` - the warning (`__ticket-head`, `__ticket-body`, `__go`, `__stay`, `__stamp`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-sky`, `--ik-sea`, `--ik-sea-dark` | sky, water, waves and ferry windows |
| `--ik-sand`, `--ik-leaf` | the island's beach, hill and palm |
| `--ik-wood`, `--ik-wood-dark` | the sign planks |
| `--ik-sign-ink`, `--ik-link` | sign text and link colour |
| `--ik-ticket`, `--ik-ticket-ink`, `--ik-stamp` | ticket paper, text and stamp |
| `--ik-bob` | speed of the boat |

Slots: the heading, the sentence, the link text and its `href`, the visitor tally, and the ticket text.

## Behaviour
Clicking the link opens the ticket and moves focus to "Board the ferry", which in the demo thumps a BON VOYAGE stamp and sails the ferry across to the island's pier. "Stay on shore" or Escape closes it. On a real site, remove the click handler so the link goes straight to the hosted guestbook. Nothing is stored. Reduced motion stills the bobbing, waves and stamp; the ferry moves to the pier at once instead of sailing.

## Accessibility
The link carries `aria-expanded` and `aria-controls` for the ticket; focus moves in on open and returns on close; Escape closes it. Scenery is hidden from screen readers. Text sits on dark wood at high contrast.

## Remix ideas
- A lighthouse keeper's logbook with a beam that sweeps.
- A bus stop timetable where the guestbook is the next departure.
- A mailbox on a country lane with the flag raised.
