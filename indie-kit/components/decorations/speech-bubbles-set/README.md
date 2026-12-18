# Speech bubbles set
Six comic text bubbles in pure CSS: speech, thought, shout burst, whisper, retro terminal box and a narrator caption.

## What it is
A family of dialogue boxes for guestbook quotes, comic strips or character pages. Every bubble is a `<p>` with a CSS tail or burst shape; a tiny face shows who is talking.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-speech-bubbles-set` - one item (root); add `--say`, `--think`, `--shout`, `--whisper`, `--retro` or `--narrator`
- `__box` - the bubble shape and its tail
- `__text` - the words
- `__who` (`--bop`, `--nib`, `--zig`) - the speaker's face; plain `__who` has a surprised "o" mouth, and each named modifier has its own expression (Bop smiles, Nib squints in thought, Zig grins); the narrator box has no speaker

## Customise
| Token | Controls |
|---|---|
| `--ik-ink` | outlines, text, shadows |
| `--ik-bubble`, `--ik-think`, `--ik-narrator` | bubble fills |
| `--ik-shout`, `--ik-shout-text` | burst fill and its text |
| `--ik-retro-bg`, `--ik-retro-text` | terminal box colours |
| `--ik-font` | font stack |
| `--ik-wiggle-time` | hover wiggle |

Slots: the text of each bubble; leave out `__who` if you do not want a speaker.

## Behaviour
No script. Hovering a bubble gives it a one-off wiggle; the terminal box has a blinking caret (about once a second). Reduced motion stops both.

## Accessibility
Text is plain paragraph text with strong contrast in every variant. Speaker faces are `aria-hidden`; put the speaker's name in the text if it matters.

## Remix ideas
- Tall gothic bubbles with torn edges and red-ink lettering for a horror comic.
- Chat-app style bubbles in two colours for an "interview" page.
- Pixel dialogue boxes with a bouncing continue arrow for a game fan page.
