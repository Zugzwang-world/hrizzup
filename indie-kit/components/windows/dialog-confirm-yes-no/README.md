# Confirm dialog (yes / no)
A kawaii question dialog with two buttons, where the No button is a little shy.

## What it is
A cute confirm box: gingham desktop, candy-stripe title bar, a round "?" bubble and two pill buttons. On a mouse the No button hops away a few times before it gives in. Whatever you choose gets a reply, and "Ask again" resets the box. Use it for a guestbook question, a poll or a gentle joke.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [vulpecula.neocities.org](https://vulpecula.neocities.org/) - Gate asking to proceed with bracketed '[ > yes ]' and '[ > no ]' buttons after a warning about bones and taxidermy imagery.

## Anatomy
- `.ik-dialog-confirm-yes-no` - root, tokens, `data-ik-dodges` (how many hops, 0 to turn off)
- `__box`, `__bar`, `__bartitle` - the dialog and its striped title bar
- `__main`, `__mark`, `__q`, `__sub` - icon and question
- `__arena` - the area the No button can hop around in
- `__btn--yes`, `__btn--no` - the answers (`data-ik-answer`)
- `__result`, `__reply`, `__btn--again` - the reply and the reset button

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-pink`, `--ik-pink-deep` | bar, bubble and border colours |
| `--ik-cream` | dialog face |
| `--ik-ink` | text |
| `--ik-yes`, `--ik-yes-ink` | Yes button |
| `--ik-no`, `--ik-no-ink` | No button |
| `--ik-border` | border thickness |
| `--ik-hop` | hop speed |

Slots: question, sub-line, the three replies at the top of `script.js`, button labels.

## Behaviour
Hovering No with a mouse moves it to a random spot inside the arena, up to `data-ik-dodges` times; touch taps do the same. After that it behaves like a normal button. Yes or No shows a reply; Ask again returns to the question. With reduced motion the button never moves. Nothing is stored.

## Accessibility
Both answers are real buttons in reading order, reachable and activatable by keyboard (the dodge only reacts to a pointer). The reply is a polite live region and focus moves to "Ask again". Focus rings are dashed and high contrast.

## Remix ideas
- A grumpy goth version where Yes is the one that runs away.
- A three-button poll (Yes, No, Ask me tomorrow) with a tally.
- A terminal-style "Continue? [y/N]" prompt with the same dodge.
