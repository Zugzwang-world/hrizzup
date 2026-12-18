# Stretch and squash title
A shop-banner title whose letters squash flat and stretch tall in a rolling wave, with a rubberiness slider and boing-on-poke.

## What it is
Old banner-ad text that bounced like rubber. Each letter scales from a wide, short shape to a narrow, tall one, anchored at the baseline so it seems to push off the ground. The wave runs along the word because each letter starts a little later than the one before.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [cloudcover.neocities.org](https://cloudcover.neocities.org/) - Title with wide letter spacing in lowercase.

## Anatomy
- `.ik-stretch-squash-title` - root, tokens and `data-ik-stretch`
- `__banner`, `__kicker`, `__sub` - the banner and its small lines
- `__title` - the heading with `data-ik-split`; the script builds `__word` and `__ch` spans inside it
- `__controls`, `__range`, `__btn` - the rubberiness slider and the hold-still button
- `__ch--boing` - the one-off bounce when a letter is poked

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-body-font` | fonts |
| `--ik-face`, `--ik-edge`, `--ik-shadow` | letter and shadow colours |
| `--ik-banner`, `--ik-stripe` | banner colours |
| `--ik-stretch` | rubberiness (0 is still) |
| `--ik-beat` | seconds per wobble |

Slots: the title words and small lines. `data-ik-stretch` sets the starting rubberiness.

## Behaviour
The script splits the title into letter spans with a staggered index. CSS keyframes read `--ik-stretch` so the slider changes the effect live. Entering a letter with a mouse or finger plays a short bounce. Nothing is stored. With reduced motion nothing moves.

## Accessibility
The heading's full text is in `aria-label`; the letter spans are `aria-hidden`. Slider and button are native controls with visible focus. The wobble is slow (one cycle per 1.6s) and never flashes.

## Remix ideas
- A jelly-lettered pastel dessert menu where letters wobble as if made of gelatin.
- A rubber-hose cartoon title card with white gloves poking the letters.
- A heavy metal band logo that stretches taller on every drum hit.
