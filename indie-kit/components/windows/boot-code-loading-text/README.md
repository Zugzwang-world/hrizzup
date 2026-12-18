# Boot code loading text
A full-screen start-up sequence: a BIOS banner, a "Starting Pebble" heading with a blinking cursor, typed system-check lines, a block progress bar and an enter link.

## What it is
An intro screen that behaves like an old computer starting up. A heading with a blinking underscore cursor sits over a log of silly checks ("feed the guestbook ... fed") that types itself out, while a chunky block bar fills. When it finishes, an "Enter the site" link and a Reboot button appear.

## Seen on
[win99.dev](https://win99.dev/): a start-up message in code-style lettering (a "Starting ..." line with a trailing underscore cursor). Ours is an original rebuild of the idea, with its own invented system and text.

## Anatomy
- `.ik-boot-code-loading-text` - root; `data-ik-speed` is milliseconds per character
- `__bios` - top banner; `__head` - the "Starting ..." heading with cursor
- `__body` - wraps the log and the side panel; they stack on narrow screens
- `__log` - the typed lines, read from its `data-ik-lines` attribute, one per line
- `__panel` - a boxed system summary: `__logo` (ASCII pebble) and `__spec` (a `<dl>` of invented hardware lines)
- `__meter` and `__fill` - the progress bar
- `__foot` - `__status`, `__skip`, `__enter`, `__again`

## Customise
| Token | Controls |
|---|---|
| `--ik-font` | monospace font |
| `--ik-bg`, `--ik-text`, `--ik-dim` | screen, log and banner colours |
| `--ik-accent`, `--ik-ok` | heading and result colours |
| `--ik-bar`, `--ik-bar-bg` | progress bar |
| `--ik-size` | base text size |
| `--ik-cursor-speed` | cursor blink period |

Slots: heading, banner text, the side panel's logo and spec lines, the lines in `data-ik-lines` (use `.....` to get a coloured dotted leader and result), `data-ik-speed`, the enter link target.

## Behaviour
The script types each line, pausing briefly between lines, and fills the bar by progress. Skip (button or Escape) completes it instantly; Reboot replays it. Typing pauses while the tab is hidden. Nothing is stored. With reduced motion the finished screen is shown straight away and the cursor does not blink.

## Accessibility
The log is not a live region, so screen readers read the final text once. The bar is a `progressbar` with a live value. All controls are real buttons or links with visible focus. The cursor blinks about once a second.

## Remix ideas
- Green-on-black with a flickering scanline, for a hacker-themed shrine.
- A cute pastel "waking up" screen with kaomoji and a sleepy progress bar.
- Make it a once-per-visit splash by saving a flag and skipping it on return visits.
