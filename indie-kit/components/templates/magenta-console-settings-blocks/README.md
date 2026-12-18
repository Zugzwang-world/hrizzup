# Magenta console settings blocks
A home page built like a game's settings console: a log, working toggles, notices and a save-data panel.

## What it is
A starter page for a game, zine or tool that wants its front page to feel like a ship console. Every toggle really changes the page (palette, size, width, scanlines), and the save panel exports and imports those choices as a string.

## Seen on
- [neocities.corru.observer](https://neocities.corru.observer) - borrows its structure and mood: one column of titled blocks with terse command lines, two-option toggles, warning boxes and import/export. Ours is an original rebuild with an invented game.

## Anatomy
1. `__stack` - terse log lines and a live epoch value (`terminal-output-block`)
2. `__head` - title and blurb
3. `__settings` - six two-option preferences (`site-settings-panel`)
4. `__notices` - double-bordered callouts (`notice-warning-boxes`)
5. `__data` - export, import, select, delete, string box and list box (`data-import-export-panel`, a new kit pattern)
6. `__footer` - 88x31 style banner (`buttons-88x31-set`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | page and block backgrounds |
| `--ik-text`, `--ik-dim` | text colours |
| `--ik-accent`, `--ik-border` | accent and borders |
| `--ik-scan` | scanline strength (0 to .15) |
| `--ik-max`, `--ik-base` | column width, text size |
| `--ik-font-head`, `--ik-font-body` | fonts |

Slots: log lines, game name, notice text, the list of preferences (add a row and a matching `data-ik-*` rule).

## Behaviour
Each button sets a `data-ik-*` attribute on the root, which swaps tokens. State is saved under `ik:magenta-console-settings-blocks`. Export writes a base64 string; import reads it back; delete clears everything. The epoch ticks once a second unless reduced motion is on.

## Accessibility
Groups are labelled; pressed state is `aria-pressed`; messages use `role="status"`. The large interface size option raises text to 18px. Reduced motion removes the cursor blink and the ticking.

## Remix ideas
- Swap magenta for amber and call it a lighthouse keeper's log.
- Turn the toggles into chunky arcade switches.
- Add a "language" pair and a "reduce flashing" pair for a real game.
