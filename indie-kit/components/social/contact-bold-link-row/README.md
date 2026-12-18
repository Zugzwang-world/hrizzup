# Bold contact link row
A brutalist row of big colour-block buttons: blog and feed, games, fediverse, newsletter, skyline and a copy-able email.

## What it is
A contact card shouting "FIND ME HERE" over chunky buttons with thick black borders and hard shadows. Each button carries a name and a small handle. The email control copies the address to the clipboard and says so.

## Seen on
- [emreed.net](https://emreed.net/): a bold row of links for blog and feed, a games page, the fediverse, a newsletter, email and a microblog. Ours is an original rebuild of the idea, in our own code and copy.

## Anatomy
- `.ik-contact-bold-link-row` - root card
- `__kicker`, `__title` - small line and the big headline
- `__row` - the grid of buttons
- `__link` - one colour block (`data-ik-tint` 1 to 6 picks its colour); `__email` is the copy button with `__hint`
- `__note` - the closing line, also the live message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | display and text fonts |
| `--ik-ink`, `--ik-paper` | outlines/text and card background |
| `--ik-t1` ... `--ik-t6` | the six button colours |
| `--ik-shadow` | card shadow offset |

Slots: the link text and `href`s, the handles, `data-ik-address`, the headline and the note.

## Behaviour
Hover lifts a button, press sinks it. The email button uses the clipboard when available and otherwise prints the address so it can be copied by hand. Nothing is stored. Reduced motion removes the movement.

## Accessibility
Real anchors and one real button, all reachable by keyboard with a thick dashed focus ring. Colour is never the only cue: every block has a text name. Copy confirmation is announced politely.

## Remix ideas
- Pastel rounded stickers with a drop shadow for a soft kawaii card.
- A single vertical stack for narrow sidebars with icons drawn in CSS.
- Neon-on-black version where each block glows in its own colour.
