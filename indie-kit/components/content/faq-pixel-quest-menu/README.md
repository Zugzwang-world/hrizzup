# FAQ (pixel quest menu)
Four story, character, update and playable-content questions as a game menu, answered by a typewriter dialogue box.

## What it is
A frequently-asked-questions block dressed as a retro game's help screen. The visitor picks a question from a menu with a blinking arrow, and the answer types itself out in a speech box. Good for a game, comic or story site with four things people always ask.

## Seen on
- [ourpleguy.neocities.org](https://ourpleguy.neocities.org/): a short FAQ answering four questions about the story, characters, updates and playable content. Ours is an original rebuild of the idea, with our own text and art.

## Anatomy
- `.ik-faq-pixel-quest-menu` - root, tokens and `data-ik-speed`
- `__title` - the scroll heading
- `__menu` and `__q` - the question buttons (a tablist); the answer lives in `data-answer`
- `__dialog` - the speech box, with `__who` (speaker), `__text` (typed answer), `__skip` and `__more` (bobbing arrow)
- `__hint` - the key hint line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font for everything |
| `--ik-panel` | outer panel colour |
| `--ik-border`, `--ik-border-shadow` | the double pixel border |
| `--ik-text`, `--ik-accent` | body text, and title/arrow colour |
| `--ik-select-bg`, `--ik-select-text` | selected question |
| `--ik-dialog-bg` | speech box background |
| `--ik-pixel` | border thickness |

Slots: question text, the `data-answer` text on each button, the speaker name, `data-ik-speed` (milliseconds per letter).

## Behaviour
Choosing a question types its answer into the speech box, one letter at a time. Skip shows it all at once. Arrow keys, Home and End move through the questions. Nothing is stored. With reduced motion the answer appears whole and the arrow stops blinking.

## Accessibility
Real buttons in a tablist with a labelled tabpanel; the answer area is a polite live region. Reduced motion shows the full answer immediately. Text contrast is high on the dark panel.

## Remix ideas
- A cosy tea-shop menu board with chalk lettering and a steam-curl bullet.
- A spaceship computer with green readout lines and a blinking cursor.
- A paper fortune-teller with folded flap questions that open to the answer.
