# Welcome card with questions
A cottage-garden welcome card: greeting, "what's going on here?" and a swappable intro.

## What it is
The first thing a newcomer reads: a slowly turning paper flower, a big italic welcome, a handwritten subheading and an intro paragraph with a drop cap. Three question buttons swap the paragraph, so one card can answer "what is this", "who made it" and "where do I start".

## Seen on
- [linwood.neocities.org](https://linwood.neocities.org/): a welcome heading with a "what's going on here?" subheading and intro paragraph.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-welcome-whats-going-on` - root card, tokens
- `__flower`, `__petals`, `__heart` - the inline SVG flower
- `__title`, `__ask` - greeting and subheading
- `__intro` - the paragraph (live region; `--swap` while changing)
- `__choices`, `__choice` - question buttons, each carrying its answer in `data-answer`
- `__sign` - sign-off

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand-font` | serif text and handwritten accents |
| `--ik-paper`, `--ik-ink`, `--ik-border` | card, text, edge |
| `--ik-leaf`, `--ik-petal`, `--ik-heart` | greens and the flower colours |
| `--ik-spin` | flower rotation speed |

Slots: greeting, subheading, the first paragraph, each button label plus its `data-answer`, the sign-off.

## Behaviour
Clicking a button marks it pressed, writes its `data-answer` into the intro and replays a soft fade. Nothing is stored. Reduced motion stops the flower and the fade.

## Accessibility
Native buttons with `aria-pressed`, a polite live region for the answer, visible focus rings. Dark olive text on cream passes 4.5:1.

## Remix ideas
- A pixel-art version: chunky sprite heart instead of the flower, monospace text.
- A night-sky welcome with a moon and constellation buttons.
- A zine page with cut-out letters for the greeting and tape on the card.
