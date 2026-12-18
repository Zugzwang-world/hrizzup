# Link-back button and code
An 88x31 site button made in pure CSS, with a colour picker and a copy-able HTML snippet that matches it exactly.

## What it is
The "link to me" box: a tiny banner for your site and the HTML a visitor pastes to display it. Because the button is only inline CSS and text, there is no image file to host or lose.

## Seen on
Common indie-web pattern.

Our survey of popular Neocities sites saw versions of it on:

- [avenue.neocities.org](https://avenue.neocities.org/) - 'Link to Me?' strip of four buttons.
- [lydels.neocities.org](https://lydels.neocities.org/) - Link-back box with copy-paste code.
- [monsieurdoll.neocities.org](https://monsieurdoll.neocities.org/) - 'Link me' area with 88x31 and 32x32 buttons and copyable code.
- [nyaa.neocities.org](https://nyaa.neocities.org/) - Own banner with copyable HTML snippet.
- [sakuradreams.neocities.org](https://sakuradreams.neocities.org/) - One 88x31-style site button.
- [seafare.neocities.org](https://seafare.neocities.org/) - Two link-back banner images with a polite do-not-hotlink note.

## Anatomy
- `.ik-link-back-button-code` - root card with `data-ik-name`, `data-ik-tag`, `data-ik-url`
- `__title`, `__intro` - heading and blurb
- `__preview` and `__button` - the live 88x31 button (styled inline by the script)
- `__picker` - three colourway radios
- `__label`, `__code`, `__copy`, `__msg` - snippet box, copy button and result message

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | fonts |
| `--ik-bg`, `--ik-ink`, `--ik-border` | card colours |
| `--ik-accent` | highlight and copy button |
| `--ik-code-bg`, `--ik-code-text` | code box |
| `--ik-stripe` | dashed frame round the preview |

Slots: `data-ik-name`, `data-ik-tag`, `data-ik-url` (replace the placeholder with your real address), intro text. Colourways live in the `STYLES` table at the top of `script.js`.

## Behaviour
The script writes the same inline style into the preview button and the snippet, so what you see is what they get. The chosen colour is remembered under `ik:link-back-button-code` in `localStorage`. "Copy code" uses the clipboard and falls back to selecting the text. Reduced motion removes the message animation.

## Accessibility
Radios, textarea and button are native with visible focus. The button has an `aria-label`; copy results are announced politely.

## Remix ideas
- A flickering neon sign button with a glow and a fake "OPEN" lamp.
- Pixel-art stamp that looks like a postage stamp with perforated edges.
- Gothic black-red button with a tiny bat silhouette drawn in CSS.
