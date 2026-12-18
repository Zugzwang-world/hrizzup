# Fullwidth wave title
A fullwidth-character title framed by bracket glyphs and rows of drifting wave symbols, with a box to type your own and five frames.

## What it is
Fullwidth letters (the wide forms of the Latin alphabet) look like a stretched, dreamy font anywhere Unicode works. Here the title sits between corner brackets, with rows of tilde-waves above and below drifting sideways under a striped sun. Type your own title and pick a frame.

## Seen on
- [fauux.neocities.org](https://fauux.neocities.org/) - a title in fullwidth characters with bracket glyphs and wave symbols. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-fullwidth-wave-title` - root panel
- `__sun` - striped sun behind
- `__wave`, `__wave--low` - the two drifting wave rows
- `__title` - the real `h1`
- `__tag` - fullwidth tagline
- `__form`, `__input`, `__frame` - the optional title maker

## Customise
| Token | Controls |
|---|---|
| `--ik-title-a`, `--ik-title-b` | title gradient |
| `--ik-wave` | wave colour |
| `--ik-sun-a`, `--ik-sun-b` | sun |
| `--ik-panel`, `--ik-line`, `--ik-ink` | panel, border and text |
| `--ik-wave-time` | wave speed |

Slots: the title, the tagline, `data-ik-frame`. To use it without the maker, delete the `form` and write the fullwidth text by hand.

## Behaviour
The script converts typed ASCII to fullwidth (code point plus 0xFEE0; spaces become the wide space), adds the chosen brackets and updates the `aria-label`. Nothing is stored. Reduced motion stops the waves.

## Accessibility
`aria-label` holds the plain words; decoration is `aria-hidden`; buttons use `aria-pressed`; the title wraps rather than scrolls.

## Remix ideas
- Lowercase fullwidth in soft pink with hearts for brackets.
- A shop-sign version with vertical text on the left edge.
- Swap the waves for stars and rotate frames automatically every few seconds.
