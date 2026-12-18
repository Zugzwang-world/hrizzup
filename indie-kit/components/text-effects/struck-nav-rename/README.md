# Struck-through nav label
A menu link keeps its old name crossed out beside the new one, so the navigation shows the site's rename history.

## What it is
A navigation bar on graph paper where some links carry two words: the old name with a hand-drawn strike through it, and the new name written next to it in a scrawl. Hovering or tabbing to one says when it changed. A button hides the old names for visitors who want a tidy menu.

## Seen on
- [letslearntogether.neocities.org](https://letslearntogether.neocities.org/): a menu label for an old section name was struck through to read as its new name. Ours is an original rebuild of the idea.

## Anatomy
- `.ik-struck-nav-rename` - root, the whole header card
- `__title`, `__tag` - site name and tagline
- `__nav` - the menu; `__link` is one entry (`__link--current` marks the current page)
- `__old` - the crossed-out old name (an `<s>` element; the strike is drawn by its `::after`)
- `__new` - the new name; `__sr` - hidden text for screen readers
- `__note` - status line that explains a rename; `__toggle` - show/hide old names
- `__body`, `__h` - sample content below

## Customise
| Token | Controls |
|---|---|
| `--ik-font`, `--ik-hand` | body and handwriting fonts |
| `--ik-paper`, `--ik-grid` | paper and its grid lines |
| `--ik-ink` | text and borders |
| `--ik-old`, `--ik-new` | old (struck) and new label colours |
| `--ik-accent` | hover highlight |
| `--ik-draw-time` | speed of the strike being drawn |

Slots: the link labels. For a renamed link, wrap the old name in `<s class="ik-struck-nav-rename__old">`, add the new name in `__new`, and put the date in `data-ik-renamed`.

## Behaviour
The strike draws itself left to right on load. Hover or focus on a renamed link writes "X became Y, renamed in ..." into the status line. The toggle collapses the old names. Nothing is stored. With reduced motion the strike appears at once and the collapse has no transition.

## Accessibility
Links are real anchors with a visible focus ring. Screen readers hear "Blog (was Daily)". The status line is polite. The toggle reports `aria-pressed`. Contrast is high on the cream paper.

## Remix ideas
- A chalkboard menu with white chalk strikes and yellow replacement words.
- A receipt-paper version where old prices-style labels are struck in red ink.
- A dark terminal bar where old commands are shown with a red line-through.
