# Inset text inputs
Sunken two-tone text boxes in four flavours: plain, dark console, multi-line, and disabled, with a red error state.

## What it is
The "pressed into the page" text box of the early web. Dark top-left and bright bottom-right edges plus a soft inner shadow make the field look carved out; a ring of frame colour surrounds it. A dark variant looks like a little terminal window.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-inputs-inset-set` - put it on any `<input>` or `<textarea>`; tokens live here
- `--dark` - green-on-black console field
- `--area` - taller, resizable textarea
- `:disabled`, `:focus` and `:invalid:not(:placeholder-shown)` states
- demo-only: `.ik-demo__field`, `.ik-demo__label` wrappers

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text`, `--ik-placeholder` | field colours |
| `--ik-dark`, `--ik-light` | sunken edges |
| `--ik-frame` | outer ring |
| `--ik-focus` | focus ring |
| `--ik-error` | invalid state |
| `--ik-font`, `--ik-size` | type |

Slots: labels, placeholders, input types.

## Behaviour
CSS only. The error state uses `:invalid` together with `:placeholder-shown`, so an empty field is never red; every input needs a `placeholder` (a single space works) for that to work.

## Accessibility
Each field sits in a `<label>`; focus is a thick amber ring, not only a colour change; errors change colour and edge, and native validation messages remain.

## Remix ideas
- Frosted dark-mode fields with a cyan glow on focus.
- Paper-slip fields with only a bottom dotted line.
- Chunky pixel inputs with a blinking block caret colour.
