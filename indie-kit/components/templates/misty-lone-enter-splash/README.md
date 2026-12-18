# Misty lone ENTER splash
A sparse, mysterious entrance page built around one giant enter link.

## What it is
A whole home-page template for a splash entrance: a small all-ages badge, a cut-away well with a lantern sinking on its rope, a huge italic "enter", whisper lines, a lights-out switch, three house rules, a best-viewed note and a quiet footer line. The tab title is a line of poetry.

## Seen on
- [overthesea.neocities.org](https://overthesea.neocities.org): borrowed the near-empty structure and quiet mystery; ours is an original rebuild with invented art and words.

## Anatomy
1. `__badge` – small linked safe badge (`site-badges-made-with`)
2. `__scene` – inline SVG well: moon, stars, stone shaft, roots, glowing mushrooms, buried key and cup, a little door, and the `__lantern` on its rope
3. `__enter` – the one big link (`splash-enter-page`)
4. `__whispers` – the `__whisper` line and a "listen again" button
5. `__lamp` – lights-out switch with a status note
6. `__rules` – three house rules before you go down
7. `__note` – best-viewed note with a tiny CSS screen (`badge-best-viewed`)
8. `__foot` – last-mended line, visitor number and a way back up
9. `<title>` – poetic tab title (`scrolling-tab-title`)

## Customise
| Token | Use |
|---|---|
| `--ik-bg` | darkness |
| `--ik-mist` | mist glow |
| `--ik-text` | text |
| `--ik-muted` | note, rules, footer |
| `--ik-glow` | lantern, hover, focus |
| `--ik-line` | rules border |
| `--ik-font` | font |
| `--ik-drift` | lantern speed |

Slots: badge, scene, enter word, whisper lines (in script.js), switch labels, rules, note, footer, title.

## Behaviour
Hovering or focusing the enter link, or pressing "listen again", shows the next whisper line. The lights switch dims the sky and mist and widens the lantern's glow; press it again to undo. Nothing is stored and nothing makes sound. The lantern sinks and rises slowly; reduced motion stops it.

## Accessibility
Real links and buttons with a visible dotted focus ring; the whisper uses `aria-live="polite"`; the switch uses `aria-pressed`; the scene is hidden from screen readers; text contrast meets 4.5:1.

## Remix ideas
- "Make it a sunlit sea version with a lighthouse."
- "Use a pixel-art door instead of a well."
- "Spell enter in hand-drawn chalk letters."
