# Update log with theme try-ons
Dated site update log with stamped change types; old theme entries have a button that re-skins the box in that past look.

## What it is
The "what's new" box every hand-built site grows: a dated, newest-first list of changes, each tagged with little rubber stamps (new page, theme, font, border, fix). The twist is that entries which changed the site's look keep a swatch button, so a visitor can try on that old theme for a moment and see what the box looked like back then.

## Seen on
- [00s.neocities.org](https://00s.neocities.org): the home page keeps a long dated log of site changes, full of theme, font and border-colour swaps. Ours is an original rebuild of that idea, with our own code, art and text.

## Anatomy
- `.ik-update-log-swatch-diary` - root, holds the tokens; `--mint`, `--grape`, `--night` are the past looks
- `__head`, `__title`, `__count` - the coloured header bar
- `__bar`, `__status`, `__reset` - the "now wearing" line and the back-to-today button
- `__list`, `__entry` - the scrolling log, one item per update
- `__date`, `__body`, `__stamps`, `__stamp`, `__text` - one entry's parts
- `__try`, `__chip` - the try-on button and its swatch (the chip carries the look's modifier class, so it shows that look's colours)

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-mono` | body font; dates, stamps and count |
| `--ik-bg`, `--ik-text` | box background and text |
| `--ik-border`, `--ik-head-text` | border, header bar, dividers; header text |
| `--ik-accent` | drop shadow and stamp outlines |
| `--ik-border-width` | double border thickness |
| `--ik-list-height` | how tall the log gets before it scrolls |
| `--ik-swap-time` | colour fade when changing looks |

Slots: the title, the count line, the status line, each entry (a `<time>`, its stamps and text), and each past look: a button with `data-ik-look="name"` and `data-ik-label`, plus a `.ik-update-log-swatch-diary--name` rule that sets the tokens.

## Behaviour
Clicking "try this look on" adds that look's modifier class to the root, marks the button pressed and updates the status line; clicking it again, or "back to today", restores the current look. Nothing is stored. With reduced motion the colours switch without fading and the pressed button does not shift.

## Accessibility
Buttons are real `<button>`s with `aria-pressed` and a visible dashed focus ring. The status line is `aria-live="polite"`, so the change is announced. The scrolling list can be focused and scrolled from the keyboard. Every look keeps body text above 4.5:1 contrast.

## Remix ideas
- A ruled notebook page with washi-tape stamps and a pencil-grey ink look.
- A terminal log where each try-on swaps the phosphor colour (green, amber, white).
- A sticky-note sidebar version with only the last five entries and no scrolling.
