# Deadpan quote anthology
Sparse monochrome one-joke quote collection: sliced banner, text nav, quote list, stamp buttons and an update button.

## What it is
A starter page for a site that collects one thing and says so plainly. Here the invented subject is people announcing that somebody left the kettle on. Mostly paper, ink and one red; the humour is in the attributions.

## Seen on
[twelvemen.neocities.org](https://twelvemen.neocities.org) - borrows the sparse quote-anthology structure and deadpan mood: a sliced banner, a few text links, a plain list of short attributed quotes, small stamp buttons and an update button. Ours is an original rebuild with invented subject, quotes and art. The original's shrunk mobile viewport trick is deliberately not copied.

## Anatomy
1. `__banner` - slice divider strip, title and subtitle (pattern `divider-pixel-set`)
2. `__nav` - four-to-five plain text links (pattern `navbar-button-row`)
3. `__rule` - dashed slice divider (pattern `divider-pixel-set`)
4. `__feature` - kettle drawing and a "quote of the moment" with an "another one" button (pattern `quote-block-set`)
5. `__quotes` - numbered list of ten quotes in two columns (pattern `quote-block-set`)
6. `__stamps` - four 99x56 stamp links (pattern `stamps-99x56-set`)
7. `__footer` - the update button that opens a one-line log (pattern `last-updated-stamp`)

## Customise
| Token | Controls |
|---|---|
| `--ik-bg`, `--ik-surface` | paper and button colours |
| `--ik-text`, `--ik-muted` | ink and attribution colours |
| `--ik-accent` | the one red |
| `--ik-border` | borders and shadows |
| `--ik-font-head`, `--ik-font-body`, `--ik-font-mono` | fonts |
| `--ik-measure` | maximum page width |

Slots: the quotes (keep each `li > blockquote > p + footer`), stamp texts, the update date and log line.

## Behaviour
The script picks a random quote for the feature box, "another one" picks a different one and highlights it in the list, and the update button toggles its log line. Nothing is stored. Reduced motion stops the steam and the scrolling.

## Accessibility
Native lists, links and buttons; `aria-current` on the nav; the picked quote is announced politely; contrast is above 4.5:1; the steam stops under reduced motion.

## Remix ideas
- A recipe-card collection with a cream and tomato palette.
- A dark mode "ghost sightings" anthology with white ink and blue accent.
- A quotes-from-my-group-chat page with speech-bubble stamps.
