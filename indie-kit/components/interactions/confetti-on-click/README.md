# Confetti on click
A party invitation whose RSVP buttons shoot a burst of paper confetti from wherever you click.

## What it is
Press a button and coloured rectangles, dots and stars fly up and fall back with gravity, tumbling as they go. The burst starts at the pointer, or at the button when you use the keyboard. Handy for sign-ups, guestbook posts, level-ups or birthdays.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-confetti-on-click` - root (the invitation), tokens
- `__balloon--a/b/c`, `__kicker`, `__title`, `__sub`, `__facts` - the card's dressing
- `__buttons` > `__btn` - each carries `data-ik-burst`, the number of pieces
- `__count` - live-region tally
- `__canvas` - transparent overlay the confetti is drawn on

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display-font` | body and headline fonts |
| `--ik-paper`, `--ik-ink` | card and text colours |
| `--ik-accent`, `--ik-accent-dark` | title, dashes, main button |
| `--ik-c1` to `--ik-c5` | the confetti colours |

Slots: all card copy; each button's `data-ik-burst` (size of the burst); start tally in `__count`.

## Behaviour
Each click creates pieces with random direction, speed, spin and lifetime; one animation loop moves and draws them and stops itself when none are left or the tab is hidden. The tally only counts clicks in this page (nothing is stored). With reduced motion nothing flies: a still ring of confetti appears around the click for a moment and disappears.

## Accessibility
Buttons are real buttons and work with Enter or Space. The canvas is `aria-hidden` and ignores pointer events. The tally is announced politely. Pieces fade out; nothing flashes.

## Remix ideas
- Gold stars and hearts only, for a "thanks for the guestbook entry" corner.
- Falling cherry-blossom petals that drift sideways for a spring page.
- Tiny pixel squares in a 4-colour palette for an arcade high-score screen.
