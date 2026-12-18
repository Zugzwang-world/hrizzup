# Custom select
A fully styled dropdown select built as a button and listbox, with arrow keys, type-ahead, a preset option, a change event and a hidden form value.

## What it is
A native `<select>` can't be restyled much, so this one is a button that opens a list. The chosen value is copied into a hidden input so it still submits with a form.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-select-custom-dropdown` - root; tokens live here, `data-ik-name` names the field
- `__label` - visible label
- `__button` with `__value` and `__arrow` - the closed control
- `__list` - the `role="listbox"`; each `li role="option"` carries `data-value`
- hidden `<input>` - the submitted value

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-text` | surfaces and text |
| `--ik-border` | outline |
| `--ik-accent`, `--ik-accent-text` | shadow and highlighted row |
| `--ik-muted` | disabled options |
| `--ik-font`, `--ik-size` | type |
| `--ik-speed` | arrow speed |

Slots: the options, label text and placeholder. Mark one option `aria-selected="true"` in the HTML to start with it chosen. Give each instance its own label and value ids (the demo has a mood picker and a soundtrack picker side by side).

## Behaviour
Click or press Down/Up on the button to open. Arrows, Home and End move; Enter or Space picks; Escape or Tab closes; typing letters jumps ahead; clicking outside closes. Disabled options are skipped. Choosing copies the value into the hidden input and fires a bubbling `change` event from the root whose `detail` holds `name`, `value` and `label`; the demo's "ON AIR" screen listens for it. Nothing is stored.

## Accessibility
Follows the listbox pattern: `aria-haspopup`, `aria-expanded`, `aria-activedescendant`, `aria-selected`. Focus returns to the button on close. Reduced motion removes the arrow turn.

## Remix ideas
- Parchment scroll with wax-seal bullets for a fantasy character picker.
- Terminal style with a blinking cursor row and `>` markers.
- Cute pastel pill select with an emoji in front of each option.
