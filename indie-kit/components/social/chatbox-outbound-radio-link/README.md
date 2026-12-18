# Chatbox radio link
A chatbox offered only as an outbound text link, framed as a bench radio with a channel knob, a needle meter and an optional beep.

## What it is
Some sites don't embed their chat; they send you to it. This piece is honest about that: a short sentence and one link ("Tune in to the chatbox"), set into a chunky radio panel that you can fiddle with while you decide. The knob changes channels and shows how many (pretend) people are on air; the red button pings the needle.

## Seen on
Inspired by a chatbox offered as an outbound text link instead of an embed on [abnormalsweater.neocities.org](https://abnormalsweater.neocities.org/). This is an original rebuild of the idea, with its own code, art and copy.

## Anatomy
- `.ik-chatbox-outbound-radio-link` - root and tokens
- `__top` - `__title`, the blinking `__led`, and the `__sound` toggle
- `__panel` - `__display` (`__chan`, `__who`), `__meter` with `__needle`, and `__controls` (`__knob`, `__ptt`)
- `__line` - the sentence containing the `__link`; `__fine` - small print

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-body`, `--ik-body-light`, `--ik-body-dark` | the radio case |
| `--ik-panel`, `--ik-ink` | front panel and its text |
| `--ik-lcd`, `--ik-lcd-bg` | amber display |
| `--ik-led-on` | LED and needle colour |
| `--ik-link` | link colour |
| `--ik-knob` | knob colour |
| `--ik-needle-time` | needle swing time |

Slots: the title, the sentence and link text with its `href`, the `crowd` list in the script (listeners per channel), and the small print.

## Behaviour
The knob steps through eight channels and updates the display and needle. The red button swings the needle while held. Sound is off until you press "sound: off"; then the controls make short square-wave beeps through WebAudio. Nothing is stored. Reduced motion stops the LED blink, the idle needle wobble and the knob turn animation.

## Accessibility
All controls are real buttons with focus rings; the knob's label states the channel; the channel display is a polite live region. The link has plain text and the sound is opt-in.

## Remix ideas
- A ship's telegraph with a lever instead of a knob.
- A pastel pocket radio with a heart-shaped LED.
- A tin-can phone with the link on the string.
