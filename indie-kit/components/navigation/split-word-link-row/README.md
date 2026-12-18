# Split word link row
A homepage that is only one drifting row of lowercase links whose words are split and decorated, closing up into whole words on hover.

## What it is
The whole front page is a single row of twelve short links: about, diary, artwork, music, ask, shop, realms, poetry, photos, terminal, inventor, press. Each word is broken into pieces with a small mark between them, alternate pieces in another colour, and the row sways a little. Hover or focus a word and it closes up and lights.

## Seen on
- [axayacatl.neocities.org](https://axayacatl.neocities.org/): a one-row homepage of short lowercase links with oddly split or decorated words.

Ours is an original rebuild of the idea, in our own code and art.

## Anatomy
- `.ik-split-word-link-row` - root nav
- `__eyebrow`, `__moon`, `__note` - decoration and the caption line
- `__list` - the flowing row; `__link` - a link with `aria-label` and `data-word`
- `__bit` - a word fragment; `__gap` - the mark between fragments

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | typeface and word size |
| `--ik-ink`, `--ik-bit`, `--ik-hot` | link and fragment colours |
| `--ik-gap-color` | split marks |
| `--ik-moon`, `--ik-eyebrow` | moon / hover colour and small text |
| `--ik-spread` | gap between fragments |
| `--ik-speed` | closing-up time |

Slots: change the words by editing the spans; captions live in the `LINES` table in script.js.

## Behaviour
Hovering or focusing a link updates the caption line below the row; clicking marks it current (demo only; real links would navigate). Pure CSS closes the gaps. Reduced motion stops the moon floating and the closing-up transition. Nothing is stored.

## Accessibility
Screen readers hear each plain word via `aria-label`; the decorated copy is `aria-hidden`. Keyboard focus triggers the same closing-up as hover, with a dashed ring. Colours on the dark sky pass 4.5:1.

## Remix ideas
- Sunny pastel daytime version with the words split by flowers.
- A terminal version where each link is a command with a cursor.
- Cut-out ransom-note letters in a zine style.
