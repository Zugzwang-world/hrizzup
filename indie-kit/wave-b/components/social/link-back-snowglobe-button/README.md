# Link-back button with snow globe and copy code
Animated 88x31 snow-globe site button with its HTML code, a button or text-link choice and a copy-to-clipboard control.

## What it is
The "link back to me" box from the bottom of a personal site. A tiny CSS-drawn 88x31 button (a snow globe with a little house, snow drifting inside) sits above a code box holding the HTML a visitor pastes into their own links page. Two radio buttons swap the code between the image button and a plain text link, and one click copies it.

## Seen on
- [teppyslayouts.neocities.org](https://teppyslayouts.neocities.org): a small animated site button with its link-back code and a copy-to-clipboard control at the foot of the home page. The button art and text here are our own.

## Anatomy
- `.ik-link-back-snowglobe-button`: the card, holding both code snippets in `data-ik-code-button` and `data-ik-code-text`.
- `__title`, `__intro`: heading and invitation.
- `__button`: the 88x31 button, with `__globe` (`__snow`, `__house`) and `__btn-text`.
- `__choice` (`__legend`, `__option`): radio buttons for button code or text-link code.
- `__code-label`, `__code`: the read-only code box.
- `__copy`, `__status`: copy button and its announced result.

## Customise
| Token | What it sets |
|---|---|
| `--ik-card-bg` | card background |
| `--ik-card-ink` | card text |
| `--ik-border` | borders and bevel shadow |
| `--ik-accent` | title, copy button, card shadow |
| `--ik-btn-a` | top half of the button |
| `--ik-btn-b` | bottom half and globe base |
| `--ik-btn-ink` | button text and snow |
| `--ik-glass` | globe glass and highlights |
| `--ik-code-bg` | code box background |
| `--ik-font` | body font |
| `--ik-font-mono` | button, code and labels |
| `--ik-snow-speed` | snow settling time |

Slots: title, intro line, button text, the two snippets (`data-ik-code-button`, `data-ik-code-text`; write them HTML-escaped).

## Behaviour
`script.js` gives each instance its own radio group, swaps the code box between the two snippets, and copies the current code with the Clipboard API; if that is refused it selects the text and asks for ctrl+c. The message clears after three seconds. Nothing is stored. The snow is a CSS loop; reduced motion freezes it and drops the button's hover lift.

## Accessibility
Everything is a native control: a link, two labelled radio buttons in a fieldset, a labelled read-only textarea and a `<button>`. Copy results are read out by a polite live region. The globe art is hidden from screen readers; the button's text names the site. Focus shows a dashed outline; text meets 4.5:1.

## Remix ideas
- "Make the button a tiny pixel cassette with a spinning reel and the code box styled like a tape label."
- "Turn it into a summer version: a beach ball button, sand-coloured card and a wavy border."
- "Give it a terminal look: green text on black, the code box as a prompt, and the copy button as a [ COPY ] command."
