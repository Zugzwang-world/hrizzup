# Riddle door
A stone archway with a wooden door that swings open when the visitor answers a riddle.

## What it is
A client-side password gate dressed as a dungeon door. The panel asks a riddle; type the answer and knock. A wrong answer shakes the door and, after a couple of misses, adds a hint. The right answer swings the door open on a cosy secret room. A button fetches another riddle and another relocks the door.

This is a toy: answers live in the page, so anyone viewing the source can read them. Do not use it to guard anything private.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-password-door` - root, with `data-ik-hint-after` (wrong tries before a hint)
- `__scene` - `__arch` holding `__room` (`__secret-title`, `__secret`, `__glow`) and the `__leaf` door (`__plank`, `__ring`, `__eye`), plus `__step`
- `__panel` - `__kicker`, `__riddle`, `__form` (`__lab`, `__input`, `__knock`), `__msg`, `__tries` (`__count`), `__buttons` (`__btn`), `__note`
- Modifiers on the root: `--open`, `--shake`

## Customise
| Token | Controls |
|---|---|
| `--ik-stone`, `--ik-stone-dark` | the archway |
| `--ik-wood`, `--ik-wood-dark` | the door |
| `--ik-iron` | straps and eye outline |
| `--ik-glow` | light in the room |
| `--ik-parch`, `--ik-ink` | riddle card and text |
| `--ik-accent` | kicker and the eye |
| `--ik-swing` | how long the door takes to open |
| `--ik-font`, `--ik-ui-font` | font stacks |

Slots: the `RIDDLES` list in `script.js` (riddle, accepted answers, hint), the secret room text in the HTML, the miss messages, `data-ik-hint-after`.

## Behaviour
Answers are compared in lower case with everything but letters removed, so "A Clock!" works. The current riddle number is remembered in `localStorage` under `ik:password-door`; the door always starts locked. Reduced motion makes the door open instantly and drops the shake.

## Accessibility
A labelled input and real buttons; the riddle and the result messages are live regions; the secret text is hidden from assistive tech until the door opens. The door art is decorative.

## Remix ideas
- A glowing sci-fi airlock with a numeric keypad.
- A cottage front door with a doormat that asks a question.
- A treasure chest with a rusty padlock and a pirate riddle.
