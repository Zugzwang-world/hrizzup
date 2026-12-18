# Terminal output block
A green-phosphor monitor that types out a short shell session, with replay and skip.

## What it is
A way to present facts about yourself as a fake command-line session: commands appear to be typed, their output follows, and a block cursor blinks at the end. The whole page text is real HTML, so it still reads without the effect.

## Seen on
Common indie-web pattern; no single source.

Our survey of popular Neocities sites saw versions of it on:

- [eldritchdata.neocities.org](https://eldritchdata.neocities.org/) - Neofetch-style list of PC, desktop, window manager, theme, icons, terminal, browser and editor.
- [neocities.corru.observer](https://neocities.corru.observer/) - Top stack of terse command-like control lines and an epoch value.

## Anatomy
- `.ik-terminal-output-block` - root, tokens, `data-ik-speed` (ms per typed character)
- `__bezel` and `__screen` - the monitor casing and glass (scanlines on `::after`)
- `__log` holding `__line` paragraphs; `--cmd` lines have a `__prompt` and a `__typed` command
- `__dim`, `__dir` - output colouring; `__cursor` - blinking block
- `__bar`, `__btn`, `__led` - controls under the monitor

## Customise
| Token | Controls |
|---|---|
| `--ik-bezel`, `--ik-bezel-dark` | monitor plastic |
| `--ik-screen-bg` | glass colour |
| `--ik-ink`, `--ik-ink-dim`, `--ik-ink-hi` | main, secondary and bright text |
| `--ik-glow` | phosphor glow colour |
| `--ik-font`, `--ik-size` | font and size |
| `--ik-blink` | cursor blink period |

Slots: every `__line`; mark a command line with the `--cmd` modifier and wrap the command in `__typed`.

## Behaviour
On load the script hides every line, then reveals them in order, typing each command character by character. Replay starts again; Skip to end shows everything. Hiding the tab shows everything and stops the timers. Nothing is stored. With reduced motion the session appears complete at once and the cursor stops blinking.

## Accessibility
The container is `role="log"` with real text; the cursor is hidden from screen readers. Buttons are real buttons with a visible focus ring. The cursor blinks about once a second.

## Remix ideas
- Amber monochrome with a heavier glow for a 70s mainframe feel.
- A white-on-black modern terminal with rounded window and traffic-light buttons.
- A pastel "cute terminal" with a cat prompt and kaomoji output.
