# Cursor trail (text snake)
A line of text that snakes along the path of the pointer, on a green-phosphor bulletin board.

## What it is
Each letter of a short message follows the exact path the pointer took, spaced evenly like a snake, so a message such as "hello, night owl!" trails behind the cursor and curls round corners. When the pointer stops, the snake stays where it is. The demo is a 1990s dial-up bulletin board with a text box for changing what the snake says.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-cursor-trail-text` - root: the whole screen, focusable so arrow keys can steer; holds `data-ik-text` and `data-ik-spacing`
- `__layer` - pointer-transparent layer where the script puts the letters
- `__letter` - one character (built by the script)
- `__bar`, `__cols`, `__panel`, `__title`, `__menu`, `__link`, `__motd`, `__news`, `__bulletins` - demo bulletin-board content
- `__table`, `__field`, `__input` - last-callers table and the message box
- `__foot`, `__cursor` - hint line with a blinking underscore
- `--still` modifier - added by the script when reduced motion is on

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | all text |
| `--ik-screen` | screen background |
| `--ik-glow`, `--ik-dim` | main and secondary text colour |
| `--ik-snake` | colour of the trailing letters |
| `--ik-snake-backing` | dark patch behind each letter, keeps it readable over text |
| `--ik-border` | panel borders |
| `--ik-size` | letter size |

Slots: the board text, `data-ik-text` (the message) and `data-ik-spacing` (pixels between letters, along the path).

## Behaviour
The script records the eased pointer position as a path, and every frame places letter *k* at distance *k* x spacing back along that path. The animation frame loop runs only while the head is still catching up to the pointer, then stops. Arrow keys nudge the head when the root has focus. Typing in the box rebuilds the snake. Reduced motion: the snake is replaced by a still caption near the bottom of the screen and the pointer no longer moves anything. Nothing is stored.

## Accessibility
The layer is `aria-hidden`, so screen readers just read the page. The root has a label that explains the keyboard steering. Letters have a dark backing so they never make the page unreadable, and the snake can be pushed away simply by moving the pointer. The blinking underscore is slow and stops for reduced motion.

## Remix ideas
- Pink bubble letters trailing a "welcome to my room" message on a pastel page.
- A short magic spell in gold serif letters that follows the cursor on a fantasy fan page.
- The visitor's name, taken from a form, snaking round on a guest-book page.
