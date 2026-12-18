# Theme: green phosphor terminal
A green-on-black terminal homepage skin with scanlines, bracketed links, prompt-style headings and a blinking cursor.

## What it is
A phosphor-terminal skin: black glass with green glow text, faint scanlines, prompt-style headings (`$ cat about.txt`), bracketed nav links that invert on hover, hairline boxes and a sidebar placed on the left like a file tree.

## Seen on
Common indie-web pattern; no single source.

## Anatomy
- `.ik-theme-terminal-green` - root, the whole homepage shell, holds the tokens
- `__banner` - site title (`__title`), tagline (`__tagline`) and two decorative spans (`__deco`)
- `__nav` - five links, the current one marked `aria-current="page"`
- `__body` - the two columns: `__main` (`__about`, `__updates`) and `__side` (`__status`, `__badges`, `__counter`)
- `__sysinfo` - an ASCII drawing of the home server (`__art`, a `pre` with `role="img"`) and a last prompt line (`__prompt`) with its own blinking cursor
- `__box` - the shared panel class; `__heading`, `__link`, `__badge`, `__count`, `__footer`

## Customise
| Token | Controls |
|---|---|
| `--ik-bg` | page background |
| `--ik-surface` | box and panel background |
| `--ik-text` | body text colour |
| `--ik-accent` | accent colour (buttons, bars, highlights) |
| `--ik-accent-text` | text colour on the accent |
| `--ik-border` | border and bevel colour |
| `--ik-heading-font` | heading font stack |
| `--ik-body-font` | body font stack |
| `--ik-link` | link and nav text colour |
| `--ik-dim` | dimmer phosphor for secondary text |

Slots: the title and tagline, the five nav labels, the about text, the three updates (date and text), the status line, the four badge labels, the counter number and the footer line. The skeleton is the same in every theme of this set, so you can swap the stylesheet to re-skin the same markup.

## Behaviour
No script. A block cursor after the title blinks once a second; reduced motion holds it solid.

## Accessibility
The scanline overlay has pointer-events none so it never blocks clicks. Links are `href="#"` in the demo, the current page is marked with `aria-current`, and every link shows a visible focus ring.

## Remix ideas
- Go amber instead of green for an old-mainframe feel.
- Add a typed-out boot sequence above the banner.
- Make the counter flip digits like a terminal readout.
