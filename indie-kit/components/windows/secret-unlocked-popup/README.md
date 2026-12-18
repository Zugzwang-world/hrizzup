# Secret unlocked popup
A retro 'secret unlocked' dialog whose close X is secretly a link that opens a hidden room.

## What it is
A bevelled, pixel-era dialog that pops up after a short wait to congratulate the visitor. Its close X looks like an ordinary window button, but it is an anchor: closing it also takes you to the secret. In the demo the link reveals a small "secret room" note; on a real site point it at a hidden page.

## Seen on
- [underwhite.neocities.org](https://underwhite.neocities.org/home): a "secret unlocked" popup whose close X holds a hidden link. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-secret-unlocked-popup` - root overlay, holds tokens and `data-ik-delay`
- `__shade` - dimmed backdrop
- `__window` - the dialog; `__bar`, `__title` and `__close` (the link) make the title bar
- `__body` - `__icon` (inline SVG pixel key) and `__text`
- `__fine` - small print
- `__room` - the revealed secret, a sibling of the root

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | dialog font |
| `--ik-window-bg` | dialog face |
| `--ik-border-light`, `--ik-border-dark` | bevel edges |
| `--ik-bar-a`, `--ik-bar-b`, `--ik-bar-text` | title bar gradient and text |
| `--ik-text` | body text |
| `--ik-accent` | X hover colour |
| `--ik-pop-time` | pop-in speed |

Slots: title, message, fine print, the secret room text, the X's `href`, and `data-ik-delay` (milliseconds before it appears).

## Behaviour
After the delay the dialog appears and focus goes to the X. Clicking the X closes it and shows the secret room; Escape closes it without the reveal. The remembered state is stored under `ik:secret-unlocked-popup`; the demo ignores it so you can always see the popup, and the "re-lock" button replays it. Reduced motion turns off the pop-in, title shimmer and rise.

## Accessibility
The dialog has a role and label, the X is a real link with a descriptive accessible name, and everything works from the keyboard. Shimmer is slow and subtle, never a flash.

## Remix ideas
- A parchment-and-wax-seal "treasure found" scroll with a wax-seal X.
- A green-on-black terminal "ACCESS GRANTED" box whose X links to a hidden page.
- A kawaii sticker-style "you found a secret!" bubble with a heart for the close button.
