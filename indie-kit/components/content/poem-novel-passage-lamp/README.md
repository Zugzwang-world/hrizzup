# Novel passage with lamp
A quoted passage from an invented novel about a house leaning on its hills, beside a night scene whose windows light with a lamp switch, with text-size buttons.

## What it is
A literary quote block for a fan page, reading list or book shrine. The passage sits on aged paper with a drop cap and a double rule, next to a drawn house in the hills. The lamp button lights or darkens the windows (and dims the page); A- and A+ resize the text.

## Seen on
- [hillhouse.neocities.org](https://hillhouse.neocities.org/): a quoted novel passage about a house standing against its hills. Ours is an original rebuild of the idea, with an invented book, passage and art.

## Anatomy
- `.ik-poem-novel-passage-lamp` - root (a `figure`); `--lit` when the lamp is on; `data-ik-size` starting scale
- `__scene` - the SVG house; `__win` - each window
- `__page` - paper side with `__chapter`, `__quote`, `__cite`
- `__tools` and `__btn` - lamp and size buttons (`data-act`)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-ui-font` | reading and button fonts |
| `--ik-paper`, `--ik-dim` | page colour lit and unlit |
| `--ik-ink` | text |
| `--ik-accent` | drop cap, rule and hover |
| `--ik-win`, `--ik-win-off` | window colours |
| `--ik-size` | text scale (set by the script) |

Slots: chapter line, passage text, citation, the drawing.

## Behaviour
The lamp button toggles the lit class; A- and A+ change the size between 0.8 and 1.5 times. Nothing is stored. Reduced motion stops the windows flickering and the page fade.

## Accessibility
Buttons are real and labelled; the lamp state is `aria-pressed` and written in the label. The passage is a blockquote with a citation. Text contrast stays above 4.5:1 in both lamp states.

## Remix ideas
- A parchment scroll with ink-blot corners and a quill button instead of the lamp.
- A cosy window-seat version with rain on glass and a reading-light toggle.
- A comic-panel version where each sentence is a caption box over a sketch.
