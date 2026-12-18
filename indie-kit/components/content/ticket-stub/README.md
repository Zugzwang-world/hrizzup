# Ticket stub
A vintage cinema ticket with notched perforation whose stub really tears off and tapes back on.

## What it is
An "admit one" ticket for a gig page, a film-night invite or a "things I went to" scrapbook. Facts sit in a tidy strip and the stub is a separate piece that falls away when torn.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-ticket-stub` - root with tokens (`--torn` modifier set by the script)
- `__ticket` - flex row holding `__main` and `__stub`
- `__main`: `__house`, `__film`, `__tag`, `__facts` (a `dl`), `__fine`
- `__stub`: `__admit` (vertical text) and `__no`
- `__controls`: `__btn` and `__status`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and title font stacks |
| `--ik-paper`, `--ik-stub` | main ticket and stub colours |
| `--ik-ink` | text and border colour |
| `--ik-accent` | button colour |
| `--ik-notch` | perforation notch size |
| `--ik-tear-time` | tear animation length |

Slots: venue, title, tagline, the five facts, fine print and ticket number.

## Behaviour
The button (or a click on the stub) tears the stub: it tilts and drops away. Press again to tape it back. The script counts tears in `localStorage` under `ik:ticket-stub` and reports it in the status line. Reduced motion makes the change instant.

## Accessibility
Buttons are native with `aria-pressed`; the status line is a polite live region, so the effect is announced. Dark red on cream passes contrast comfortably.

## Remix ideas
- A neon arcade token-ticket with a green-on-black palette.
- A train ticket with hole-punch marks instead of a tear-off.
- A festival wristband-style ticket with holographic foil.
