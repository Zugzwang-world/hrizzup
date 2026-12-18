# Elevator floor navigation
A brushed-steel elevator panel whose round floor buttons are the site sections; doors close, the floor counter ticks, and the new room is revealed.

## What it is
Each section of a small personal site is a floor of an invented building. Press a button: it lights up, the doors slide shut, the orange display counts up or down one floor at a time, the doors open on the new floor's room card.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-elevator-floor-nav` - root, token holder, reads `data-ik-start`
- `__cab` - the elevator interior, with `__doors` (`__door--l`, `__door--r`) and the `__room` card
- `__panel` - the steel plate, with `__display` (`__arrow`, `__digit`), `__buttons`, `__plate`
- `__btn` - each floor link, holding `__num` (the round button) and `__name`

## Customise
| Token | Controls |
|---|---|
| `--ik-steel`, `--ik-steel-dark`, `--ik-steel-light` | metal |
| `--ik-wall` | outer frame |
| `--ik-lamp`, `--ik-lamp-off` | lit button and display |
| `--ik-ink`, `--ik-room` | text and room card paper |
| `--ik-font`, `--ik-font-led` | fonts |
| `--ik-ride-time` | door speed |

Slots: floor numbers and names in the HTML, matching titles and text in the `rooms` object at the top of `script.js` (or replace the room card with real page content), and `data-ik-start`.

## Behaviour
Clicking a button closes the doors, steps the counter one floor every 0.7 s, then opens them and sets `aria-current` on the arrival floor. Clicking mid-ride redirects the lift. Nothing is stored. With reduced motion the doors never move and the floor changes at once.

## Accessibility
Real links in a labelled `nav`; each has a full `aria-label`. The current floor uses `aria-current="page"` as well as a lit button. The room card is `aria-live="polite"`. Focus draws a blue ring. The display is `aria-hidden` since the room card says the same.

## Remix ideas
- A department-store lift with art-deco gold plates and "Perfumes, Toys, Haberdashery".
- A spaceship turbolift with glowing cyan touch-pads and deck names.
- A haunted hotel with a cracked display, a missing 13 button and flickering-free dim lamps.
