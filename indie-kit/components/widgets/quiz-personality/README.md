# Which-are-you quiz
A five-question personality quiz in zine print style that ends on a stamped result.

## What it is
"Which corner of the library are you?" Pick one answer per question; the most common answer type decides your result, shown with a glyph, a blurb and a tally. Your last result is remembered.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [3599.neocities.org](https://3599.neocities.org/) - Quiz about Neocities and its users.
- [isntreal.neocities.org](https://isntreal.neocities.org/) - Which-character-are-you quizzes.

## Anatomy
- `.ik-quiz-personality` - root and tokens
- `__head` - `__kicker` and `__title`
- `__play` - `__step`, `__dots` progress, `__q` fieldset with `__legend` and `__answers` (`__answer` buttons), `__back`
- `__result` - `__youare`, `__name`, `__glyph`, `__blurb`, `__tally`, `__again`

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-display` | body and headline fonts |
| `--ik-paper`, `--ik-ink` | card and text |
| `--ik-pink`, `--ik-blue`, `--ik-yellow` | the three print inks |
| `--ik-pick` | hover and chip tint |

Slots: the `QUESTIONS` and `RESULTS` objects in script.js (each answer points to a result key), the kicker and title.

## Behaviour
Each click records an answer type and moves on. After the last question the most frequent type wins (ties go to the later answer) and is saved under `ik:quiz-personality`. Back undoes one answer; "Take it again" restarts. The result stamps in; reduced motion removes that.

## Accessibility
Questions sit in a fieldset with a legend, answers are native buttons, the step count is polite, and focus moves to the result heading when it appears. Reduced motion drops the stamp and press movement.

## Remix ideas
- "Which kind of cloud are you?" in pastel kawaii with soft shapes.
- A gothic "which haunted room" quiz with candle-lit colours.
- A seven-question dating-sim style quiz with portrait slots.
