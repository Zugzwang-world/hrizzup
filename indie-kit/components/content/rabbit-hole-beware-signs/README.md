# Rabbit-hole and small-screen beware signs
Two hazard-striped garden signposts: a small-screen visitor warning and a rabbit-hole warning with a fold-out depth gauge.

## What it is
The pair of friendly warnings a sprawling hobby site hangs by its front gate: one tells phone visitors the layout was made for a big screen, the other admits the site is a time sink. Ours are wooden-post signs with striped borders, a crossed-out phone and a rabbit whose ears poke out of its burrow.

## Seen on
[thegardenofmadeline.neocities.org](https://thegardenofmadeline.neocities.org/): the home page opens with a warning for phone users and a boxed rabbit-hole warning. Ours is an original rebuild of the idea, with our own words, drawings and code.

## Anatomy
- `.ik-rabbit-hole-beware-signs` - root, a wrapping grid that holds the tokens
- `__sign` - one sign; `__sign--phone` and `__sign--burrow` pick the stripe colours
- `__title` and `__bang` - heading band and its round badge
- `__body` - holds `__art` (inline SVG drawing) and `__text` (paragraphs, `__list`)
- `__depth`, `__ask`, `__steps` - the fold-out depth gauge (a native `details`)
- `__foot` - the sign-off line
- `__ink`, `__dirt`, `__pink`, `__fur`, `__no`, `__ear` - drawing parts, coloured from the tokens

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-title-font` | body and heading fonts |
| `--ik-paper`, `--ik-ink` | sign face and text/outline colours |
| `--ik-hazard`, `--ik-hazard-dark` | first sign's stripes and heading band |
| `--ik-burrow`, `--ik-burrow-dark` | second sign's stripes, heading band and soil |
| `--ik-post` | wooden post |
| `--ik-accent` | warning red |
| `--ik-stripe` | striped border width |
| `--ik-twitch-time` | how often the ears twitch |

Slots: each heading, the warning paragraphs, the advice list, the depth gauge question and its steps, the sign-off lines. Use one sign alone by deleting the other `section`.

## Behaviour
No script. The depth gauge opens and closes as a native `details` element (remove `open` to start it shut). The rabbit's ears twitch every few seconds; with reduced motion they stay still. Below 520px the signs stop tilting and stack in one column.

## Accessibility
Each sign is a labelled section with a real heading. The drawings are `aria-hidden`. The gauge is reachable and operable from the keyboard with a visible focus ring. Text is dark ink on cream or cream on dark brown, above 4.5:1.

## Remix ideas
- Pink frog-pond version: lily-pad green stripes, a frog peeking out instead of ears.
- Spooky crypt signs: grey stone face, purple stripes, "abandon tabs, all ye who enter".
- One slim banner across the top of a page with only the phone warning and a dismiss link.
