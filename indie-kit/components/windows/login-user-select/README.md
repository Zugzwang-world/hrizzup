# Login user select
A plum-and-orange welcome screen with user tiles, a password step with hints, a guest tile, a welcome card and a turn-off button.

## What it is
A site gate or intro dressed as a computer's login screen. Pick a person tile; most ask for a password with a friendly hint, the guest tile walks straight in. A wrong password shakes the box and nudges you to the hint. Logging in shows a welcome card; Log off returns to the tiles; Turn off blacks the screen until you press it.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-login-user-select` - root and tokens
- `__top`, `__bottom`, `__middle` - the three bands
- `__intro`, `__welcome`, `__sub` - big greeting on the left
- `__panel`, `__users`, `__user` (with `__avatar`, `__name`, `__role`) - tiles
- `__form`, `__who`, `__pass`, `__go`, `__hint`, `__err`, `__back` - password step
- `__welcome-card`, `__hello`, `__note`, `__out` - after login
- `__power`, `__off`, `__wake` - turn off and wake

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | interface font |
| `--ik-top`, `--ik-bottom` | top and bottom bands |
| `--ik-mid-a`, `--ik-mid-b` | middle gradient |
| `--ik-line` | dividers and highlights |
| `--ik-text` | text colour |
| `--ik-tile`, `--ik-tile-on` | tile hover and selected |
| `--ik-a1` to `--ik-a4` | avatar colours |

Slots: each tile's `data-ik-user`, `data-ik-pass` (omit for no password), `data-ik-hint`, the role line, and the welcome card text.

## Behaviour
Choosing a tile either logs in (no password) or shows the password step. A correct password (case-insensitive) shows the welcome card and remembers the name under `ik:login-user-select`. This is theatre, not security: the passwords sit in the page. To gate real content, replace the check with a server call.

## Accessibility
Tiles are buttons with `aria-pressed`, the password box has a label, errors are announced with `role="alert"`, Escape steps back, all controls have visible focus, and reduced motion removes the shake.

## Remix ideas
- A pastel "choose your character" screen with sticker avatars and a start button.
- A spooky mansion guest book where each tile is a resident ghost.
- A band-fan-club login where the tiles are band members and the hint is a lyric.
