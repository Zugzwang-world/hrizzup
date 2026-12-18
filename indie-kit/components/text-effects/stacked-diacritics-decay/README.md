# Stacked diacritics decay
A damaged-tape text block whose letters carry towers of combining marks; slide the rot level, or point at a word to read it cleanly.

## What it is
Unicode lets you pile "combining" marks onto a letter, and browsers happily stack them above and below until the text looks eaten. This piece takes a heading and two paragraphs, buries each letter under a seeded random number of marks, and lets you turn the rot up and down, hover words to read them, or flip a Read clean switch.

## Seen on
- [ohmi.art](https://ohmi.art/) - a glitched block of text made of letters under stacked diacritics. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-stacked-diacritics-decay` - root, `data-ik-level` and `data-ik-seed`
- `__head`, `__rec`, `__file` - the recording banner
- `__text` with `[data-ik-corrupt]` elements (`__title`, `__para`)
- `__word` - one span per word, made by the script
- `__controls`, `__range`, `__clean` - the rot slider and the clean switch

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-size` | font and text size |
| `--ik-ink`, `--ik-ink-bad` | body and heading colours |
| `--ik-panel`, `--ik-line` | panel and border |
| `--ik-accent` | record dot, slider and button |
| `--ik-scan` | scanlines |

Slots: any text in a `[data-ik-corrupt]` element, plus `data-ik-level` (0 to 10) and `data-ik-seed`. Keep line-height generous so the stacked marks do not collide with the next line.

## Behaviour
On load the script wraps each word, then adds 0 to about 16 combining marks per letter using a seeded generator, so the same level always looks the same. Hover or tap shows a word clean for a moment. Nothing is stored. Reduced motion only stops the blinking record dot.

## Accessibility
Readers get the clean text from an `aria-label` on each block; corrupted words are `aria-hidden`. The slider and the button are real controls. Text contrast is high on the dark panel.

## Remix ideas
- A cheerful version where marks are sparkles and level 10 means "glitter".
- Make the text decay slowly over a minute while you stay on the page.
- A single corrupted word in an otherwise clean sentence, as a spoiler for a horror review.
