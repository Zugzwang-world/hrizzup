# RPG dialogue box
A 16-bit style text box with a pixel portrait, a name plate, typewriter text, a bobbing next arrow and a branching choice menu.

## What it is
The speech panel of a console role-playing game, set over a tiny night village drawn in SVG. An invented innkeeper talks; you click the arrow (or press Enter or Space on it) to move on, and answer her with a menu that branches.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [sicksadlibrary.neocities.org](https://sicksadlibrary.neocities.org/) - Short dialogue lines each preceded by a dash divider, read as a conversation with the library.

## Anatomy
- `.ik-rpg-dialogue-box` - root; holds tokens, `data-ik-speed`
- `__scene` - the SVG backdrop
- `__box` - the blue panel; `__portrait` (inline SVG, `__mouth` flaps while talking); `__name` - the name plate
- `__text` - the typed text; `__sr` - a hidden live copy for screen readers
- `__choices` and `__choice` - the menu built by the script
- `__next` - the bobbing arrow button
- `__script` - a hidden list of the lines; each `<li>` is one line

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | text font |
| `--ik-box-a`, `--ik-box-b` | panel gradient |
| `--ik-border` | panel and portrait border |
| `--ik-ink` | text colour |
| `--ik-name-bg`, `--ik-name-ink` | name plate |
| `--ik-cursor` | arrow and menu cursor |
| `--ik-size` | text size |

Slots: each `<li>` in `__script`. `data-ik-who` is the speaker, `data-ik-options="Label:lineNumber|..."` makes a menu (line numbers start at 0), `data-ik-goto="n"` jumps to a line afterwards. `data-ik-speed` is milliseconds per letter.

## Behaviour
Each line types out letter by letter while the portrait's mouth moves. Clicking the panel or pressing the arrow finishes the line at once; pressing it again moves on. Menus take focus and respond to the arrow keys. The last line loops back to the start. Nothing is stored. With reduced motion lines appear whole and nothing bobs.

## Accessibility
Each line is announced once, complete, through a hidden polite live region, so screen readers do not hear it letter by letter; the typed copy is hidden from them. The arrow and choices are real buttons with visible focus.

## Remix ideas
- A parchment-and-ink storybook box with a wax-seal portrait.
- A sci-fi ship console with a green monitor portrait and a beeping cursor.
- A cute pastel pet-shop keeper with heart choices.
