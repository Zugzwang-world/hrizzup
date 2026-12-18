# Star rating
A gingham-and-gloss page rating: average with fractional stars, vote bars, and a star input you can click or arrow through.

## What it is
Shows an average score with partly filled stars, a five-bar histogram, and a "Your turn" row of five stars. Your vote joins the sample crowd and the numbers update; it is remembered locally.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-rating-stars` - root and tokens
- `__head` - `__kicker`, `__title`
- `__score` - `__big` number, `__show` display stars (`__show-back`, `__show-front` clipped to the average), `__votes`
- `__bars` - `__bar` rows with `__track`, `__fill`, `__n`
- `__pick` - `__input` made of `__radio` + `__star` pairs, `__word`, `__reset`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and heading fonts |
| `--ik-card`, `--ik-ink` | card and text |
| `--ik-star`, `--ik-star-edge` | filled star and its outline |
| `--ik-star-off` | empty star |
| `--ik-accent`, `--ik-bar` | frame colour and histogram bars |
| `--ik-size` | input star size |

Slots: title, kicker, the `WORDS` and `BASE` arrays in script.js.

## Behaviour
The input is a radio group; hover and the checked state fill stars from the left using CSS only. Choosing a star stores it under `ik:rating-stars`, adds it to the sample counts and redraws average, display stars and bars. "Take my vote back" clears it. Bars ease in; reduced motion makes everything instant.

## Accessibility
Real radio inputs, so arrow keys, Tab and screen readers all work; each star label says "N stars". The average has a text alternative and the feedback word is polite. Focus ring is thick.

## Remix ideas
- Little hearts or flames instead of stars, in a gothic palette.
- Half-star ratings with a 10-step radio group.
- A review-site card with a thumbs up and down pair.
