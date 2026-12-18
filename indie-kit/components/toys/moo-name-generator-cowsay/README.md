# Moo name generator with cowsay
A MOO! button that invents a name for a cow, shown in a speech bubble with an ASCII cow, plus a little herd list.

## What it is
A meadow toy: press MOO! and get a silly cow name (titles and all), then see the cow "say" it, or say anything you type. Four moods change the cow's eyes. Names pile up in a herd; Send them home resets.

## Seen on
Observed on [howsoonisnow.org](https://howsoonisnow.org/), which has a cow name generator with a Moo! button, a cowsay-style speech box and ASCII cows. This component is an original rebuild of the idea, with its own name lists, cow art and meadow scene.

## Anatomy
- `.ik-moo-name-generator-cowsay` - root meadow scene (`__hill`, `__fence` are decoration)
- `__panel`, `__title`, `__name` - the card and the generated name (live region)
- `__moo` - the button
- `__breeds` - mood radios
- `__say` and `__input` - optional custom message
- `__speech` - the preformatted bubble and cow
- `__herd`, `__clear`, `__sound` - history, reset and sound switch

## Customise
| Token | Controls |
|---|---|
| `--ik-sky`, `--ik-hill`, `--ik-hill-dark` | the scene |
| `--ik-paper`, `--ik-ink` | panel and text |
| `--ik-accent` | button and title |
| `--ik-wood` | fence |
| `--ik-font`, `--ik-display` | body and heading fonts |

Slots: the word lists at the top of `script.js` (`FIRST`, `TITLE`, `LAST`, `SAYS`).

## Behaviour
Each press builds a name from the lists, draws the bubble and cow into the `pre`, and adds the name to the herd (last eight, kept in `localStorage` under `ik:moo-name-generator-cowsay`). "Moo out loud" is off until ticked; the moo is a synthesised sawtooth glide through a low-pass filter, created only after a press. Reduced motion removes the pop-in animation.

## Accessibility
The name is a polite live region; the cow art is labelled as a whole; every control is a native button, radio, checkbox or text input with visible focus. Sound is opt-in.

## Remix ideas
- A moonlit barn at night with a glowing lantern and sleepy cows.
- A retro green-screen terminal where `cowsay` runs on a command line.
- Swap the cows for ducks and write a pond version with different name lists.
