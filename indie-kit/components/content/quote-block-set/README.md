# Quote block set
Six pull-quote styles in one family: dotted lace, green terminal, taped typewriter slip, chalkboard, pixel speech bubble and cross-stitch sampler.

## What it is
A quote with attribution, in six skins. The base class holds the layout; each modifier only swaps tokens and a few decorations.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [twelvemen.neocities.org](https://twelvemen.neocities.org/) - About ten short quotes from varied sources with attributions, some jokes.
- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/) - Quotations section under titled headings.

## Anatomy
- `.ik-quote-block-set` - the figure and token holder
- `--lace`, `--terminal`, `--slip`, `--chalk`, `--bubble`, `--stitch` - variants
- `__text` - the blockquote with its paragraph
- `__cite` - the figcaption

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | quote font |
| `--ik-bg`, `--ik-text` | background and text |
| `--ik-cite` | attribution colour |
| `--ik-border`, `--ik-accent` | frame and big quote mark |
| `--ik-mark` | the corner mark character |
| `--ik-size` | quote size |

Slots: quote text, attribution, and which variant class you use.

## Behaviour
Static. The terminal variant has a blinking cursor in CSS, stopped under reduced motion.

## Accessibility
Semantic figure / blockquote / figcaption. All six skins keep at least 4.5:1 contrast.

## Remix ideas
- A torn-envelope variant with a postmark.
- A cinema subtitle bar variant, white on black.
- A rotating carousel that swaps one quote every 8 seconds.
