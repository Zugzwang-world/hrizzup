# Quoted definition (misspelt source)
A casual question heading over a quoted encyclopedia-style definition, cited to a cheerfully misspelt source with a spell-check squiggle.

## What it is
The friendly explainer a small site drops in for newcomers: ask the question out loud, quote a stiff dictionary-style answer, then undercut it with a joke citation. The source's name is spelt wrong on purpose and wears a red wavy underline, like a word processor caught it.

## Seen on
- cdring.neocities.org: in the middle of the single column, after the link buttons, a casual question heading over a quoted encyclopedia-style definition whose source name is playfully misspelt. Our version is our own code, art and text.

## Anatomy
- `.ik-quoted-definition-misspelt-source` - root, holds the tokens
- `__ask` - the casual question heading
- `__fig`, `__quote` - the figure and the blockquote, with a decorative big quote mark
- `__term`, `__pos` - the headword and its part of speech
- `__cite` - the source line; `__oops` marks the misspelt word; `__aside` is the joke after it

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font of the whole block |
| `--ik-heading-color` | question heading colour |
| `--ik-text-color` | definition text colour |
| `--ik-quote-bg` | quote box background |
| `--ik-quote-border` | quote box left bar and big quote mark |
| `--ik-term-color` | headword colour |
| `--ik-squiggle-color` | spell-check squiggle under the misspelt source |

Slots: the question, the headword and part of speech, the definition, the source name (wrap the misspelt word in `__oops`) and the aside.

## Behaviour
Static, no script and no motion. Fluid width up to 34rem; long words wrap.

## Accessibility
A real `blockquote` with `figcaption` and `cite`; `dfn` marks the headword. The big quote mark is CSS-only decoration. The misspelt word has a title, so the joke isn't carried by colour alone.

## Remix ideas
- Swap the squiggle colour for blue to fake a grammar warning instead of a spelling one.
- Stack two definitions of the same word from two made-up sources that disagree.
- Use it as a tooltip-sized glossary box beside a jargon word in a long post.
