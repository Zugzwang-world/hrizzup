# Member login box
A gothic members-only login card with show-password, remember-me, friendly errors and a pretend sign-in.

## What it is
The "secret members area" door of a fan club. It checks the fields, shakes on a wrong password and welcomes the visitor on a right one. It is a mock: no server is involved and the password lives in an attribute.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `form.ik-login-box-mock` - root; tokens live here; `data-ik-password` is the demo password
- `__title`, `__sub` - heading and tagline
- `__field`, `__input` - handle and password fields; `__pw` wraps the password and its `__peek` button
- `__remember` - checkbox row
- `__msg` - live message line
- `__submit`, `__links`

## Customise
| Token | Controls |
|---|---|
| `--ik-card`, `--ik-card-edge` | card and frame |
| `--ik-gold` | title, borders, links |
| `--ik-ink`, `--ik-muted` | text |
| `--ik-field`, `--ik-field-edge` | inputs |
| `--ik-accent`, `--ik-accent-text` | button |
| `--ik-ok`, `--ik-error` | messages |
| `--ik-font`, `--ik-size` | type |

Slots: all the copy. Real sign-in is for you to add; never ship a password in markup.

## Behaviour
On submit the script checks for an empty handle, an empty password, then compares to `data-ik-password`. A failure marks the field `aria-invalid`, focuses it and shakes the card (unless reduced motion is on). Success shows a welcome. "show" toggles the password field's type. Nothing is stored.

## Accessibility
Real labels, `role="alert"` message, `aria-invalid`, `aria-pressed` on the reveal button, visible gold focus outlines. Errors are text, not only colour.

## Remix ideas
- Pastel treehouse club: crayon borders and a "knock knock" button.
- Green-screen terminal login with a blinking prompt.
- Sci-fi hatch with a keypad-style password field.
