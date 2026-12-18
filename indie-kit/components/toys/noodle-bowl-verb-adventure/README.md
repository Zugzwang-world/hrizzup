# Noodle bowl verb adventure
A one-bowl text adventure told in the second person, where the verbs in the prose are the links.

## What it is
You sit at a late-night noodle counter. "In front of you is a bowl of STEW NOODLES" and the actions you can take (Inspect the stew, Ask the cook, Go home) are underlined right inside the sentences. Choices change the story and what is in your pocket; there are three endings.

## Seen on
Observed on [eggramen.neocities.org](https://eggramen.neocities.org/), whose second-person narration says "In front of you is EGGRAMEN" and offers verb links like Inspect ramen and Go home. This component is an original rebuild of the idea, with its own story, scene and engine.

## Anatomy
- `.ik-noodle-bowl-verb-adventure` - root counter-top scene
- `__sign`, `__title`, `__lantern` - shop sign
- `__view`, `__scene`, `__bowl` - an inline SVG stall scene: rainy window, menu card, the cook, and the bowl with animated steam; `__chili`, `__glint` and `__egg` in the picture follow the story
- `__caption`, `__clock` - the place-and-time line under the picture
- `__story` - the log; each paragraph is `__line`, the current one `__line--now`, past ones `__line--old`
- `__verb` - an in-sentence action button; `__picked` marks the choice you made
- `__foot`, `__inv`, `__restart` - pocket list and restart

## Customise
| Token | Controls |
|---|---|
| `--ik-wood`, `--ik-wood-light` | counter planks |
| `--ik-paper`, `--ik-ink` | page and text |
| `--ik-verb`, `--ik-verb-hover` | verb link colours |
| `--ik-sign` | sign colour |
| `--ik-glow` | lantern and highlights |
| `--ik-font`, `--ik-display` | body and sign fonts |

Slots: the `ROOMS` table in `script.js`. Each entry returns a sentence with `{{label|target}}` verb links; `state` holds simple flags.

## Behaviour
Clicking a verb freezes the old paragraph (showing what you chose), appends the next, and moves keyboard focus to its first verb. Items and flags live in memory only; Start again resets. The script also sets `is-chili`, `is-token` and `is-egg` on the root, so the picture changes with the story: chili flecks appear, the glint vanishes once you dig out the token, the egg goes once eaten. Steam, rain, the glint and the lanterns animate gently; with reduced motion they are still.

## Accessibility
Verbs are real buttons in reading order, the story is a polite live region, focus moves to the new choices, and past choices stay visible as text.

## Remix ideas
- A glowing green terminal adventure in the same engine, one command-line verb per line.
- A rainy bus-stop story with a very small cast and one ticking clock.
- A picture-book version with a single big illustration per scene.
