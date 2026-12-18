# Achievement badges
A felt pin board of locked and unlocked achievement badges, earned by playing with three buttons.

## What it is
Nine enamel-pin badges, locked ones greyed with a question mark and a progress bar. Press "Wave hello", "Feed treat" and "Ring bell" to count up; badges unlock at thresholds, pop in with a toast, and the whole collection is remembered.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [ichomancer.com](https://ichomancer.com/) - Achievements panel with close control.
- [lilithpup.dev](https://lilithpup.dev/) - Window-style modal with close icon listing achievement categories and a hall of fame with pixel avatars.
- [ne0nbandit.art](https://ne0nbandit.art/) - Hidden achievements advertised in the warning list.

## Anatomy
- `.ik-achievement-badges` - root and tokens
- `__head` - `__title`, `__count`, `__meter`
- `__board` - `__badge` cards (`is-locked`, `is-new`, `data-tone`) each with `__pin`, `__name`, `__desc`, `__prog`
- `__play` - `__act` buttons with counters, and the reset button
- `__toast` - the "Pin earned" message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and title fonts |
| `--ik-felt`, `--ik-felt-dark` | board colours |
| `--ik-card`, `--ik-ink` | badge card and its text |
| `--ik-locked` | locked pin colour |
| `--ik-gold`, `--ik-pink`, `--ik-mint`, `--ik-sky` | pin tones |

Slots: title, the `BADGES` list in script.js (name, description, glyph, tone, goal) and the action button labels.

## Behaviour
Each button increments a counter. Badges unlock when their counter reaches its goal, when all three counters are above zero, or when every other badge is earned. Counters and earned badges save under `ik:achievement-badges`. "Start over" clears them. Reduced motion removes the pop-in, toast slide and meter easing.

## Accessibility
Each badge is a labelled group announcing locked or unlocked state and percent complete; the toast is a status region; buttons are native with focus rings. Locked colours keep 4.5:1 text contrast on their cards.

## Remix ideas
- Gothic wax-seal medals on a velvet rope board.
- A pixel-art trophy shelf in an arcade colour scheme.
- A scout-sash with sewn-on patches.
