# Visual novel textbox
A translucent dialogue panel with a name tag, typewriter text, centred choice buttons and an Auto, Skip, Log and Restart strip, over a dusk rooftop scene.

## What it is
The reading screen of a romance-style visual novel. An invented student, Rin, stands in an SVG scene; the panel types her lines, narration appears in italics with the sprite faded, and two story choices branch the conversation. The story lives in a small JSON block, so you can write your own.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-visual-novel-textbox` - root; holds the tokens, `data-ik-speed` and `data-ik-auto`
- `__scene` - background SVG; `__sprite` - the character, its face set by `data-ik-mood` (`smile`, `oh`, `sad`)
- `__cover` - an invisible full-area button that advances the story
- `__box` with `__name` (the tab), `__text`, `__sr`, `__more` (the advance mark) and `__menu` with `__mbtn` buttons
- `__choices` and `__choice` - the branch buttons
- `__log`, `__logtitle`, `__loglist` - the backlog panel
- `__story` - the JSON script of nodes

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-box-bg` | panel fill |
| `--ik-box-border` | panel and button outline |
| `--ik-ink` | text colour |
| `--ik-tag-bg`, `--ik-tag-ink` | name tag |
| `--ik-accent` | menu strip and highlights |
| `--ik-choice-bg` | choice buttons |
| `--ik-size` | text size |

Slots: the JSON in `__story`. Each node has `who` (empty for narration), `text`, optional `mood`, and one of `next` (id), `choices` (a list of `[label, id]`) or `end: true`. `data-ik-speed` is ms per letter; `data-ik-auto` is the wait in Auto mode.

## Behaviour
Clicking the scene, or focusing it and pressing Enter or Space, first completes the typing, then moves on. Auto advances by itself after a pause; Skip reads on to the next choice; Log shows everything said, including your choices; Restart begins again. Nothing is stored. With reduced motion lines appear whole and the blink and pulse stop.

## Accessibility
Each line is announced whole through a hidden polite live region. Every control is a real button with visible focus and `aria-pressed` where it toggles. Choices take focus when they appear. Text is dark plum on near-white.

## Remix ideas
- A dark gothic mansion with a candle-lit sprite and blood-red name tag.
- A sci-fi bridge scene with a cyan hologram panel and monospace text.
- A cosy cafe setting in warm browns with hand-lettered choice buttons.
