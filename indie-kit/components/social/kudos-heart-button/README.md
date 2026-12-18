# Heart button with count
A big glossy heart under a blog post: tap to give kudos, up to ten, with floating hearts and a running count.

## What it is
The little "I liked this" button every blog grows. Here it is staged as a post footer with a large inline-SVG heart that turns from pale to red, pops when tapped, and releases tiny hearts. The visitor's own kudos can be taken back.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-kudos-heart-button` - root; `data-ik-start` is the count before you, `data-ik-max` your limit
- `__post` with `__meta`, `__headline`, `__excerpt` - the demo post
- `__bar` - the footer strip
- `__btn` - the button holding `__svg` (`__shape`, `__shine`) and `__float`, where `__bit` hearts rise
- `__read` with `__count` (`__num`), `__mine` and `__undo`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-card`, `--ik-ink`, `--ik-muted` | card and text colours |
| `--ik-heart`, `--ik-heart-dark` | the filled heart and its outline |
| `--ik-heart-off` | the empty heart |
| `--ik-edge` | borders |
| `--ik-pop-time` | pop duration |

Slots: the post text, the count label, the limit.

## Behaviour
Each tap adds one kudo to the count until the limit, stores your total in `localStorage` as `ik:kudos-heart-button` and floats a small heart upward. "take mine back" resets your share. A real site would store counts on a server. Reduced motion drops the pop and the floating hearts but keeps the count and colour change.

## Accessibility
The heart is a button with an `aria-label`; the status line is a live region that says how many you have given and when you have reached the limit; focus rings are visible.

## Remix ideas
- A pixel-art heart that fills like a health bar.
- A star or paw print instead of a heart, in a pet-blog palette.
- A flame button for a gothic zine with ember particles.
