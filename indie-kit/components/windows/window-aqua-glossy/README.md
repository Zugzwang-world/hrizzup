# Window (glossy pinstripe)
A pinstriped window with a glossy title bar and three jelly-drop buttons (raspberry, damson, gooseberry), over a bubbly blue wallpaper.

## What it is
The mid-2000s "lickable" window: fine horizontal pinstripes, an apricot-cream gradient title bar, and three glass jelly-drop buttons (raspberry, damson, gooseberry, our own shapes and colours) whose symbols appear when you hover the bar. The demo is a shelf of jam jars you can hold up to the light.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-window-aqua-glossy` - root, tokens and width
- `__win` - the striped window shell
- `__titlebar`, `__lights`, `__light--close|min|zoom`, `__title` - title strip and round buttons
- `__body`, `__intro`, `__caption` - content area
- `__shelf`, `__jar` - the interactive jars (toggle buttons)
- `__dock`, `__dockitem` - a tiny dock icon that appears when the window is closed or tucked away

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | font |
| `--ik-stripe-a`, `--ik-stripe-b` | pinstripe colours |
| `--ik-title-top`, `--ik-title-bottom` | title bar gradient |
| `--ik-edge` | window outline |
| `--ik-ink` | text colour |
| `--ik-close`, `--ik-min`, `--ik-zoom` | the three button colours |
| `--ik-width` | normal width |

Slots: window title, intro line, each jar's colour (`--ik-jam`), name and note (`data-ik-note`).

## Behaviour
Raspberry hides the window, damson tucks it into the dock with a squash transition, gooseberry toggles a wider window; the dock icon brings it back. A jar lifts when pressed and its note appears below. Nothing is stored. With reduced motion the transitions are removed and the window simply appears or disappears.

## Accessibility
Every control is a real button with a label; jars expose `aria-pressed`; the caption is a polite live region; focus rings are bold blue.

## Remix ideas
- A graphite palette with grey buttons for a moody photo diary.
- Swap the jars for album covers and the caption for liner notes.
- Candy-pink pinstripes with heart-shaped buttons.
