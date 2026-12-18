# Letter envelope page
Homepage as an opened letter: a stamped envelope with a wax seal unfolds a ruled-paper letter with a P.S. navigation.

## What it is
A page shell where the site's content is a personal letter. A striped airmail envelope sits at the top with address, stamp and postmark. Pressing the wax seal flips the flap open and the ruled letter unfolds beneath, ending in a "P.S." that doubles as the navigation.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-letter-envelope-page` - root, tokens, `data-ik-open` state (`false` or `true`)
- `__envelope`, `__back`, `__flap` - the envelope and its folding flap
- `__address`, `__to`, `__from`, `__stamp`, `__postmark` - envelope details
- `__seal` - the button (`__seal-wax`, `__seal-text`)
- `__reveal` and `__letter` - the unfolding wrapper and the paper; `__date`, `__greeting`, `__sign`
- `__ps` - navigation list written as a postscript
- `__footer` - closing line with the fold-back link

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | interface and handwriting fonts |
| `--ik-envelope`, `--ik-edge-a`, `--ik-edge-b` | envelope paper and airmail border |
| `--ik-paper`, `--ik-line`, `--ik-ink` | letter paper, ruled lines, ink |
| `--ik-wax` | seal colour |
| `--ik-speed` | opening time |

Slots: addressee, sender, postmark, paragraphs, sign-off, P.S. links. Set `data-ik-open="true"` to start open.

## Behaviour
Clicking the seal sets `data-ik-open="true"`: the flap flips, the letter row grows from zero height and focus moves to the letter. The footer link folds it closed again. Nothing is stored. With reduced motion everything switches instantly.

## Accessibility
The seal is a button with `aria-expanded` controlling the letter; the hidden letter is not focusable or read until opened. Ruled-line backgrounds sit behind dark ink at high contrast.

## Remix ideas
- A love-letter version in blush pink with a heart seal and pressed flowers.
- A wartime field-letter look with censor bars and a canvas satchel.
- A cyber "encrypted message" that decrypts into the page when the seal is pressed.
