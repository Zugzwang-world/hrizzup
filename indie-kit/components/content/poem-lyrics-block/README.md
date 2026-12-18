# Poem or lyrics block
A printed-sheet lyric card with a drop cap, an indented chorus, optional line numbers and a sing-along highlighter.

## What it is
Poems and song words deserve better than a wall of text. This block keeps line breaks, sets the chorus apart with a rule and italics, and can walk a highlight down the lines at a steady beat.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [hillhouse.neocities.org](https://hillhouse.neocities.org/) - Quoted novel passage about the house standing against its hills.

## Anatomy
- `.ik-poem-lyrics-block` - root, tokens, `data-ik-tempo` (milliseconds per line)
- `__head` with `__kicker`, `__title`, `__by`
- `__text` holding `__stanza` blocks (`--chorus` modifier) of `__line` paragraphs
- `__foot` with `__btn` buttons and a `__note`

## Customise
| Token | Controls |
|---|---|
| `--ik-paper`, `--ik-ink` | sheet and text colours |
| `--ik-accent` | rules, drop cap, chorus bar |
| `--ik-hilite` | sing-along highlight |
| `--ik-rule` | hairline border |
| `--ik-font`, `--ik-title-font` | body and title fonts |
| `--ik-size` | line size |

Slots: kicker, title, credit, stanzas (one `<p class="__line">` per line), footer note.

## Behaviour
"Sing along" steps a highlight down each line on a timer, then stops itself; pressing again, or hiding the tab, stops it early. "Line numbers" shows a CSS counter in the margin. Nothing is stored. Highlight fading is a short transition, removed under reduced motion.

## Accessibility
Real buttons with `aria-pressed`; each line is its own paragraph so screen readers keep the breaks. Highlight and text keep strong contrast.

## Remix ideas
- A glittery pink diary page with doodle hearts for the chorus bar.
- A dark gothic parchment with blackletter title and blood-red drop cap.
- A karaoke-bar neon version with a glowing active line.
