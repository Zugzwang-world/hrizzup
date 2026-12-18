# Are you real sign-off
A closing line in Japanese that asks the reader if they are real, then asks what Real even is.

## What it is
An unsettling little sign-off for the foot of a page. Two lines appear one after the other out of a blur (the second names "Real" in a different colour, with one slow flicker), and then a quiet English gloss fades in underneath. "Ask me again" replays it.

## Seen on
[lainzine.org](https://lainzine.org/): a closing Japanese line that asks whether you are real, followed by "what is Real?". Ours is an original rebuild of the idea with our own wording and styling.

## Anatomy
- `.ik-are-you-real-sign-off` - root (a `<footer>`); the script adds `is-ready`, `is-first`, `is-second`, `is-done`
- `__thanks` - the ordinary thank-you line above
- `__stage` - holds `__ask` (first line), `__then` (second line, with `__real`) and `__gloss`
- `__text` - the span that actually animates
- `__again` - the replay button
- `__colophon` - the zine's end matter: `__end` rule, `__sig` signature line and `__links` (previous issue, archive, note, top)

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | the Japanese lines (a mincho serif stack) |
| `--ik-ui-font` | small text and the word Real |
| `--ik-bg`, `--ik-text`, `--ik-dim` | panel, text and quiet text |
| `--ik-glow` | the soft glow around the lines |
| `--ik-real` | the colour of the word Real |
| `--ik-line` | panel border and dashed colophon rule |
| `--ik-reveal-time` | how long each line takes to appear (the script reads it for its pauses) |

Slots: both questions, the thank-you line, the gloss, the signature, the four colophon links and `data-ik-delay` (pause between lines in milliseconds).

## Behaviour
When the sign-off scrolls into view (or at once, in old browsers) the first line fades in, then the second after a pause, then the gloss. The replay button restarts it. Nothing is stored. With reduced motion everything is simply shown at once. Without the script all text is visible.

## Accessibility
Each Japanese line carries `lang="ja"` and the English gloss is real text, so screen readers get both. The flicker happens once, slowly, under three flashes a second.

## Remix ideas
- The same two questions typed out with a block cursor on a green terminal.
- A stamped-ink version where each line presses onto cream paper.
- Swap the language pair for a different one and add a third line that answers in a whisper.
