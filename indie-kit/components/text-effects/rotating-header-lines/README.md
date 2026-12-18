# Rotating header lines
A zine masthead whose tagline strip rolls through several lines, with pause and step buttons.

## What it is
A site header with a big title and a small dark strip beneath it that swaps tagline after tagline on a timer, like the changing slogans personal sites love. Add as many lines as you like.

## Seen on
- [midifreak.online](https://midifreak.online/): a header that shows rotating lines of text. Ours is an original rebuild of the idea, with our own code, art and copy.

## Anatomy
- `.ik-rotating-header-lines` - root, holds tokens and `data-ik-interval`
- `__issue` and `__name` - the small print above and the title
- `__window` - the clipping strip; `__lines` the moving list; `__line` each tagline
- `__controls` with `__btn` buttons (previous, pause or play, next) and `__count`

## Customise
| Token | Controls |
|---|---|
| `--ik-font-head`, `--ik-font-line` | fonts |
| `--ik-paper`, `--ik-ink`, `--ik-stamp` | page colours |
| `--ik-line-bg`, `--ik-line-color` | tagline strip colours |
| `--ik-line-size` | tagline size |
| `--ik-roll-time` | roll speed |

Slots: the issue line, the title, the tagline `<li>` items, and `data-ik-interval` in milliseconds.

## Behaviour
Every few seconds the list slides up one line, wrapping round at the end. It waits while the pointer is over the header or the tab is hidden. The buttons step or pause. Nothing is stored. With reduced motion it starts paused and changes without sliding.

## Accessibility
Non-visible lines are `aria-hidden` and the list is not live, so screen readers are not interrupted; the buttons are real buttons with labels and visible focus.

## Remix ideas
- A neon sign strip with glowing letters that flicker between slogans.
- A split-flap train-station board flipping each tagline letter by letter.
- A handwritten sticky-note stack where each line is peeled off to reveal the next.
